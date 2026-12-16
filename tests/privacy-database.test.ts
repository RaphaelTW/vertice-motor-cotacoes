import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

test("migration: pedidos isolados, auditoria e emissão idempotente", async () => {
  const db = new PGlite();
  const seller = "11111111-1111-4111-8111-111111111111";
  const other = "22222222-2222-4222-8222-222222222222";
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create table auth.users(id uuid primary key,raw_user_meta_data jsonb default '{}',raw_app_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;`);
    for (const file of [
      "001_initial.sql",
      "002_signup_guard.sql",
      "003_privacy_security.sql",
    ])
      await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
    await db.query(
      `insert into auth.users(id,raw_app_meta_data) values($1,'{"vertice_provisioned":true}'),($2,'{"vertice_provisioned":true}')`,
      [seller, other],
    );
    await db.exec(`set role service_role;`);
    const request = "33333333-3333-4333-8333-333333333333";
    const snapshot = JSON.stringify({
      input: { data: "2026-12-15" },
      result: { status: "ok", marker: "original" },
    });
    const first = await db.query<{
      value: { id: string; snapshot: { result: { marker: string } } };
    }>("select create_quote($1,$2,$3) as value", [seller, snapshot, request]);
    const again = await db.query<{
      value: { id: string; snapshot: { result: { marker: string } } };
    }>("select create_quote($1,$2,$3) as value", [
      seller,
      JSON.stringify({ result: { marker: "changed" } }),
      request,
    ]);
    assert.equal(again.rows[0].value.id, first.rows[0].value.id);
    assert.equal(again.rows[0].value.snapshot.result.marker, "original");
    assert.equal(
      (
        await db.query<{ count: number }>(
          "select count(*)::int as count from deals",
        )
      ).rows[0].count,
      1,
    );
    const hash = "a".repeat(64);
    assert.equal(
      (
        await db.query<{ allowed: boolean }>(
          "select consume_rate_limit($1,1,60) as allowed",
          [hash],
        )
      ).rows[0].allowed,
      true,
    );
    assert.equal(
      (
        await db.query<{ allowed: boolean }>(
          "select consume_rate_limit($1,1,60) as allowed",
          [hash],
        )
      ).rows[0].allowed,
      false,
    );
    await db.exec(
      `reset role; set role authenticated; set request.jwt.claim.sub='${seller}';`,
    );
    await db.query(
      "insert into privacy_requests(requester_id,kind,description) values($1,'access','Quero acessar meus dados')",
      [seller],
    );
    assert.equal(
      (await db.query("select id from privacy_requests")).rows.length,
      1,
    );
    await db.exec(`set request.jwt.claim.sub='${other}';`);
    assert.equal(
      (await db.query("select id from privacy_requests")).rows.length,
      0,
    );
    assert.equal(
      (await db.query("select id from audit_events")).rows.length,
      0,
    );
    await db.query("update privacy_requests set status='resolved'");
    await db.exec("reset role;");
    assert.equal(
      (
        await db.query<{ status: string }>(
          "select status from privacy_requests",
        )
      ).rows[0].status,
      "open",
    );
    assert.equal(
      (
        await db.query(
          "select entity from audit_events where entity='privacy_requests'",
        )
      ).rows.length,
      1,
    );
    await db.query("update profiles set role='admin' where id=$1", [other]);
    await db.exec(
      `set role authenticated; set request.jwt.claim.sub='${other}';`,
    );
    await db.query(
      "update privacy_requests set status='in_review', admin_note='Pedido em análise', reviewed_by=$1",
      [other],
    );
    assert.equal(
      (
        await db.query<{ status: string }>(
          "select status from privacy_requests",
        )
      ).rows[0].status,
      "in_review",
    );
    await db.query("insert into catalog(id,data) values(1,'{}')");
    await db.query("update catalog set revision=2 where id=1 and revision=1");
    assert.equal(
      (await db.query<{ revision: number }>("select revision from catalog"))
        .rows[0].revision,
      2,
    );
    await assert.rejects(
      () => db.query("update catalog set revision=2 where id=1"),
      /Revisão do catálogo desatualizada/,
    );
    assert.equal(
      (await db.query("select id from audit_events where entity='catalog'"))
        .rows.length,
      2,
    );
    assert.equal(
      (
        await db.query(
          "select id from audit_events where entity='privacy_requests'",
        )
      ).rows.length,
      2,
    );
  } finally {
    await db.close();
  }
});

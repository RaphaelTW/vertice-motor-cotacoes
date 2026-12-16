import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import data from "../data/dados.json";
import { calculate, type Catalog, type QuoteInput } from "../src/lib/engine";
test("PostgreSQL: isolamento por vendedor, perfil seguro, transação e snapshot imutável", async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb default '{}',raw_app_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to authenticated;grant execute on function auth.uid() to authenticated;`);
    await db.exec(
      await readFile("supabase/migrations/001_initial.sql", "utf8"),
    );
    const seller1 = "11111111-1111-4111-8111-111111111111",
      seller2 = "22222222-2222-4222-8222-222222222222";
    await db.query(
      `insert into auth.users(id,raw_user_meta_data,raw_app_meta_data) values($1,'{"name":"Vendedor 1","role":"admin"}','{"vertice_provisioned":true}'),($2,'{"name":"Vendedor 2"}','{"vertice_provisioned":true}')`,
      [seller1, seller2],
    );
    assert.equal(
      (
        await db.query<{ role: string }>(
          "select role from profiles where id=$1",
          [seller1],
        )
      ).rows[0].role,
      "seller",
    );
    await db.exec(`set role service_role;`);
    await db.query("insert into catalog(id,data) values(1,$1)", [
      JSON.stringify(data),
    ]);
    const reference = data.casos_de_conferencia.casos.find(
      (c) => c.id === "P08",
    )!;
    const snapshot = {
      input: reference.entrada,
      customer: { nome: "Cliente de teste" },
      result: calculate(
        reference.entrada as QuoteInput,
        data as unknown as Catalog,
      ),
    };
    const result = await db.query<{ quote: { id: string } }>(
      `select create_quote($1,$2,$3) as quote`,
      [
        seller1,
        JSON.stringify(snapshot),
        "33333333-3333-4333-8333-333333333333",
      ],
    );
    const id = result.rows[0].quote.id;
    await db.query(
      "update catalog set data=jsonb_set(data,'{tabelas,0,adesao_padrao_centavos}','0'::jsonb) where id=1",
    );
    assert.deepEqual(
      (
        await db.query<{ snapshot: unknown }>(
          "select snapshot from quotes where id=$1",
          [id],
        )
      ).rows[0].snapshot,
      JSON.parse(JSON.stringify(snapshot)),
    );
    await db.exec("begin");
    for (const [caseId, requestId] of [
      ["P06", "66666666-6666-4666-8666-666666666666"],
      ["P09", "99999999-9999-4999-8999-999999999999"],
    ]) {
      const official = data.casos_de_conferencia.casos.find(
        (c) => c.id === caseId,
      )!;
      const outside = calculate(
        official.entrada as QuoteInput,
        data as unknown as Catalog,
      );
      assert.equal(outside.status, "fora_da_tabela");
      if (outside.status !== "fora_da_tabela")
        throw new Error("Caso oficial inválido.");
      const saved = await db.query<{ quote: { id: string } }>(
        "select create_quote($1,$2,$3) as quote",
        [
          seller1,
          JSON.stringify({ input: official.entrada, result: outside }),
          requestId,
        ],
      );
      const savedId = saved.rows[0].quote.id;
      const stored = await db.query<{
        snapshot: { result: { motivo: string } };
      }>("select snapshot from quotes where id=$1", [savedId]);
      assert.equal(stored.rows[0].snapshot.result.motivo, outside.motivo);
      assert.equal(
        (
          await db.query<{ stage: string }>(
            "select stage from deals where quote_id=$1",
            [savedId],
          )
        ).rows[0].stage,
        "Cotação",
      );
    }
    await db.exec("rollback");
    await db.exec("reset role;");
    await assert.rejects(
      () =>
        db.query(
          "insert into auth.users(id,raw_user_meta_data) values('99999999-9999-4999-8999-999999999999','{\"role\":\"admin\"}')",
        ),
      /Cadastro exclusivo/,
    );
    await db.exec("set role service_role;");
    assert.equal(
      (await db.query<{ n: number }>("select count(*)::int as n from deals"))
        .rows[0].n,
      1,
    );
    await assert.rejects(
      () => db.query("update quotes set snapshot=$1 where id=$2", ["{}", id]),
      /imutáveis/,
    );
    await db.exec(
      `reset role;set role authenticated;set request.jwt.claim.sub='${seller2}';`,
    );
    assert.equal((await db.query("select * from quotes")).rows.length, 0);
    assert.equal((await db.query("select * from deals")).rows.length, 0);
    await assert.rejects(
      () =>
        db.query(`select create_quote($1,'{}',$2)`, [
          seller2,
          "44444444-4444-4444-8444-444444444444",
        ]),
      /permission denied/,
    );
    await assert.rejects(
      () => db.query(`insert into catalog(id,data)values(1,'{}')`),
      /row-level security/,
    );
    await db.exec(`set request.jwt.claim.sub='${seller1}';`);
    assert.equal((await db.query("select * from quotes")).rows.length, 1);
    await db.query(`update profiles set role='admin' where id=$1`, [seller1]);
    assert.equal(
      (
        await db.query<{ role: string }>(
          "select role from profiles where id=$1",
          [seller1],
        )
      ).rows[0].role,
      "seller",
    );
    await db.query(`update deals set stage='Venda' where quote_id=$1`, [id]);
    assert.equal(
      (await db.query<{ stage: string }>("select stage from deals")).rows[0]
        .stage,
      "Venda",
    );
    await assert.rejects(
      () =>
        db.query(`update deals set owner_id=$1 where quote_id=$2`, [
          seller2,
          id,
        ]),
      /permission denied/,
    );
    await db.exec("reset role;");
    await db.query(`update profiles set role='admin' where id=$1`, [seller2]);
    await db.exec(
      `set role authenticated;set request.jwt.claim.sub='${seller2}';`,
    );
    assert.equal((await db.query("select * from quotes")).rows.length, 1);
    await db.query(`update catalog set data='{}' where id=1`);
  } finally {
    await db.close();
  }
});

import { NextResponse } from "next/server";
import { sessionDb } from "../../../lib/server";
import seed from "../../../../data/dados.json";
import { z } from "zod";
import { originError, limitRequest } from "../../../lib/security";
import { validateCatalog } from "../../../lib/catalog-validation";
import type { Catalog } from "../../../lib/engine";
export async function POST(request: Request) {
  const origin = originError(request);
  if (origin) return origin;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL)
    return NextResponse.json(
      { error: "Ambiente ainda não configurado." },
      { status: 401 },
    );
  const db = await sessionDb();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  const { data: profile } = await db
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin")
    return NextResponse.json(
      { error: "Acesso exclusivo do administrador" },
      { status: 403 },
    );
  const limited = await limitRequest(
    request,
    "catalog-import",
    user.id,
    3,
    3600,
  );
  if (limited) return limited;
  const { error } = await db.from("catalog").insert({ id: 1, data: seed });
  if (error)
    return NextResponse.json(
      {
        error:
          error.code === "23505"
            ? "As tabelas já foram importadas."
            : error.message,
      },
      { status: 400 },
    );
  return NextResponse.json({ ok: true });
}

const updateSchema = z.object({
  revision: z.number().int().positive(),
  catalog: z.unknown(),
});

export async function PATCH(request: Request) {
  const origin = originError(request);
  if (origin) return origin;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL)
    return NextResponse.json(
      { error: "Ambiente não configurado." },
      { status: 503 },
    );
  const db = await sessionDb();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
  const { data: profile } = await db
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin")
    return NextResponse.json(
      { error: "Acesso exclusivo do administrador." },
      { status: 403 },
    );
  const limited = await limitRequest(
    request,
    "catalog-update",
    user.id,
    20,
    3600,
  );
  if (limited) return limited;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Formato inválido." }, { status: 400 });
  try {
    validateCatalog(parsed.data.catalog as Catalog);
  } catch {
    return NextResponse.json(
      { error: "Catálogo inválido. Confira referências, datas e valores." },
      { status: 400 },
    );
  }
  const { data: current, error: readError } = await db
    .from("catalog")
    .select("data")
    .eq("id", 1)
    .single();
  if (readError || !current)
    return NextResponse.json(
      { error: "Catálogo indisponível." },
      { status: 503 },
    );
  const proposed = parsed.data.catalog as Catalog;
  if (
    JSON.stringify(proposed.categorias) !==
      JSON.stringify(current.data.categorias) ||
    JSON.stringify(proposed.listas_de_veiculos) !==
      JSON.stringify(current.data.listas_de_veiculos)
  )
    return NextResponse.json(
      {
        error:
          "Categorias e listas de veículos são somente leitura neste editor.",
      },
      { status: 400 },
    );
  const { data, error } = await db
    .from("catalog")
    .update({
      data: parsed.data.catalog,
      revision: parsed.data.revision + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .eq("revision", parsed.data.revision)
    .select("revision")
    .maybeSingle();
  if (error)
    return NextResponse.json(
      { error: "Não foi possível salvar o catálogo." },
      { status: 503 },
    );
  if (!data)
    return NextResponse.json(
      {
        error:
          "O catálogo foi alterado por outra pessoa. Recarregue antes de salvar.",
      },
      { status: 409 },
    );
  return NextResponse.json({ revision: data.revision });
}

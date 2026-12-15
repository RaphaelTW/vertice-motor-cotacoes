import { NextResponse } from "next/server";
import { z } from "zod";
import { sessionDb, adminDb } from "../../../lib/server";
import { calculate, type Catalog } from "../../../lib/engine";
const schema = z.object({
  input: z.object({
    data: z.string(),
    base: z.string(),
    uf: z.string().optional(),
    tipo: z.enum(["carro", "moto", "caminhao"]),
    marca: z.string().min(1).max(120),
    modelo: z.string().min(1).max(250),
    ano_modelo: z.number().int().optional(),
    valor_fipe_centavos: z.number().int(),
    plano: z.string().optional(),
    adicionais: z.record(z.string(), z.array(z.string())).optional(),
    adesoes: z.record(z.string(), z.number().int()).optional(),
    cupom_pct: z.number().optional(),
  }),
  customer: z.object({
    nome: z.string().trim().min(2).max(120),
    email: z.email().max(200),
    celular: z.string().regex(/^[+()\s\d-]{8,25}$/),
    placa: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/),
  }),
  save: z.boolean().optional(),
  request_id: z.uuid().optional(),
});
export async function POST(request: Request) {
  try {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )
      return NextResponse.json(
        { error: "Ambiente ainda não configurado." },
        { status: 401 },
      );
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin)
      return NextResponse.json(
        { error: "Origem não permitida." },
        { status: 403 },
      );
    const db = await sessionDb();
    const {
      data: { user },
    } = await db.auth.getUser();
    if (!user)
      return NextResponse.json(
        { error: "Entre na sua conta para cotar." },
        { status: 401 },
      );
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success)
      return NextResponse.json(
        { error: "Confira os dados do cliente e do veículo." },
        { status: 400 },
      );
    const { input, customer, save, request_id } = parsed.data;
    const { data: catalog, error } = await db
      .from("catalog")
      .select("data")
      .eq("id", 1)
      .single();
    if (error) throw error;
    const result = calculate(input, catalog.data as Catalog);
    if (result.status === "erro") return NextResponse.json({ result });
    if (!save) return NextResponse.json({ result });
    if (!request_id)
      return NextResponse.json(
        { error: "Identificador da solicitação ausente." },
        { status: 400 },
      );
    const admin = adminDb();
    const { data: existing } = await admin
      .from("quotes")
      .select("id,number,public_token")
      .eq("request_id", request_id)
      .eq("owner_id", user.id)
      .maybeSingle();
    if (existing) return NextResponse.json({ result, quote: existing });
    const { data: profile } = await db
      .from("profiles")
      .select("name,phone")
      .eq("id", user.id)
      .single();
    const snapshot = {
      input,
      customer,
      result,
      seller: {
        nome: profile?.name ?? user.email,
        celular: profile?.phone ?? "",
      },
      created_at: new Date().toISOString(),
    };
    const { data: quote, error: writeError } = await admin.rpc("create_quote", {
      p_owner: user.id,
      p_snapshot: snapshot,
      p_request: request_id,
    });
    if (writeError) throw writeError;
    return NextResponse.json({ result, quote });
  } catch (error) {
    console.error(
      "Quote operation failed:",
      error instanceof Error ? error.message : "database error",
    );
    return NextResponse.json(
      {
        error:
          "Não foi possível concluir a cotação. Verifique a conexão e a configuração do servidor.",
      },
      { status: 500 },
    );
  }
}

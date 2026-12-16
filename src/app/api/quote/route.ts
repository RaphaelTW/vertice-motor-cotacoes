import { NextResponse } from "next/server";
import { z } from "zod";
import { sessionDb, adminDb } from "../../../lib/server";
import { calculate, type Catalog } from "../../../lib/engine";
import { limitRequest, originError } from "../../../lib/security";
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
    const origin = originError(request);
    if (origin) return origin;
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
    if (save && !request_id)
      return NextResponse.json(
        { error: "Identificador da solicitação ausente." },
        { status: 400 },
      );
    const limited = await limitRequest(
      request,
      save ? "quote-save" : "quote-calculate",
      user.id,
      save ? 12 : 60,
      900,
    );
    if (limited) return limited;
    const admin = save ? adminDb() : null;
    if (save && request_id && admin) {
      const { data: existing, error: existingError } = await admin
        .from("quotes")
        .select("id,number,public_token,snapshot")
        .eq("request_id", request_id)
        .eq("owner_id", user.id)
        .maybeSingle();
      if (existingError) throw existingError;
      if (existing) {
        const { snapshot, ...quote } = existing;
        return NextResponse.json({ result: snapshot.result, quote });
      }
    }
    const { data: catalog, error } = await db
      .from("catalog")
      .select("data")
      .eq("id", 1)
      .single();
    if (error) throw error;
    const result = calculate(input, catalog.data as Catalog);
    if (result.status === "erro") return NextResponse.json({ result });
    if (!save) return NextResponse.json({ result });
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
    const { data: quote, error: writeError } = await admin!.rpc(
      "create_quote",
      {
        p_owner: user.id,
        p_snapshot: snapshot,
        p_request: request_id,
      },
    );
    if (writeError) throw writeError;
    const { snapshot: stored, ...publicQuote } = quote;
    return NextResponse.json({ result: stored.result, quote: publicQuote });
  } catch (error) {
    console.error("Quote operation failed");
    return NextResponse.json(
      {
        error:
          "Não foi possível concluir a cotação. Verifique a conexão e a configuração do servidor.",
      },
      { status: 500 },
    );
  }
}

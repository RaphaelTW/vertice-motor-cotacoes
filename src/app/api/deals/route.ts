import { NextResponse } from "next/server";
import { z } from "zod";
import { sessionDb } from "../../../lib/server";
import { limitRequest, originError } from "../../../lib/security";

const schema = z
  .object({
    id: z.uuid(),
    stage: z.enum([
      "Novo lead",
      "Cotação",
      "Em negociação",
      "Venda",
      "Perdida",
    ]),
    loss_reason: z.string().trim().min(2).max(500).nullable(),
  })
  .refine((item) => item.stage !== "Perdida" || Boolean(item.loss_reason), {
    message: "Informe o motivo da perda.",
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
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Confira a etapa e o motivo." },
      { status: 400 },
    );
  const limited = await limitRequest(request, "deal-update", user.id, 60, 3600);
  if (limited) return limited;
  const { data, error } = await db
    .from("deals")
    .update({ stage: parsed.data.stage, loss_reason: parsed.data.loss_reason })
    .eq("id", parsed.data.id)
    .select("id,stage,loss_reason")
    .maybeSingle();
  if (error)
    return NextResponse.json(
      { error: "Não foi possível atualizar a etapa." },
      { status: 503 },
    );
  if (!data)
    return NextResponse.json(
      { error: "Negociação não encontrada." },
      { status: 404 },
    );
  return NextResponse.json({ deal: data });
}

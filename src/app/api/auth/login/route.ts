import { NextResponse } from "next/server";
import { z } from "zod";
import { sessionDb } from "../../../../lib/server";
import { limitRequest, originError } from "../../../../lib/security";

const schema = z.object({
  email: z.email().max(200),
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  const origin = originError(request);
  if (origin) return origin;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Confira e-mail e senha." },
      { status: 400 },
    );
  const ipLimited = await limitRequest(request, "login", "", 30, 900, "ip");
  if (ipLimited) return ipLimited;
  const accountLimited = await limitRequest(
    request,
    "login",
    parsed.data.email,
    8,
    900,
    "identity",
  );
  if (accountLimited) return accountLimited;
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
    return NextResponse.json(
      { error: "Ambiente não configurado." },
      { status: 503 },
    );
  const db = await sessionDb();
  const { error } = await db.auth.signInWithPassword(parsed.data);
  return error
    ? NextResponse.json(
        { error: "Não foi possível entrar. Confira suas credenciais." },
        { status: 401 },
      )
    : NextResponse.json({ ok: true });
}

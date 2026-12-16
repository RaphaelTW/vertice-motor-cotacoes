import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";
import { adminDb } from "./server";

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  return (
    (!origin || origin === new URL(request.url).origin) && site !== "cross-site"
  );
}

export function originError(request: Request) {
  return sameOrigin(request)
    ? null
    : NextResponse.json({ error: "Origem não permitida." }, { status: 403 });
}

export async function limitRequest(
  request: Request,
  action: string,
  identity: string,
  limit: number,
  windowSeconds: number,
  scope: "pair" | "ip" | "identity" = "pair",
) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret)
    return NextResponse.json(
      { error: "Servidor não configurado." },
      { status: 503 },
    );
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";
  const subject =
    scope === "ip"
      ? ip
      : scope === "identity"
        ? identity.toLowerCase().trim()
        : `${ip}:${identity.toLowerCase().trim()}`;
  const key = createHmac("sha256", secret)
    .update(`${action}:${scope}:${subject}`)
    .digest("hex");
  let allowed = false;
  try {
    const { data, error } = await adminDb().rpc("consume_rate_limit", {
      p_key_hash: key,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (error) throw error;
    allowed = data === true;
  } catch {
    return NextResponse.json(
      { error: "Controle de acesso temporariamente indisponível." },
      { status: 503 },
    );
  }
  return allowed
    ? null
    : NextResponse.json(
        { error: "Muitas tentativas. Aguarde antes de tentar novamente." },
        {
          status: 429,
          headers: { "Retry-After": String(windowSeconds) },
        },
      );
}

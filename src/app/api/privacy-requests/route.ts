import { NextResponse } from "next/server";
import { z } from "zod";
import { sessionDb } from "../../../lib/server";
import { limitRequest, originError } from "../../../lib/security";

const createSchema = z.object({
  kind: z.enum(["access", "correction", "erasure", "anonymization"]),
  description: z.string().trim().min(10).max(2000),
});
const updateSchema = z.object({
  id: z.uuid(),
  status: z.enum(["in_review", "resolved", "rejected"]),
  admin_note: z.string().trim().min(10).max(1000),
});

async function context() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
    return null;
  const db = await sessionDb();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return null;
  const { data: profile } = await db
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  return { db, user, admin: profile?.role === "admin" };
}

export async function GET(request: Request) {
  const session = await context();
  if (!session)
    return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
  const limited = await limitRequest(
    request,
    "privacy-list",
    session.user.id,
    60,
    3600,
  );
  if (limited) return limited;
  const { data, error } = await session.db
    .from("privacy_requests")
    .select(
      "id,requester_id,kind,description,status,admin_note,created_at,updated_at",
    )
    .order("created_at", { ascending: false })
    .limit(100);
  return error
    ? NextResponse.json(
        {
          error:
            "Não foi possível consultar as solicitações. Verifique a migration de privacidade.",
        },
        { status: 503 },
      )
    : NextResponse.json({ requests: data });
}

export async function POST(request: Request) {
  const origin = originError(request);
  if (origin) return origin;
  const session = await context();
  if (!session)
    return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Confira o tipo e a descrição da solicitação." },
      { status: 400 },
    );
  const limited = await limitRequest(
    request,
    "privacy-create",
    session.user.id,
    5,
    3600,
  );
  if (limited) return limited;
  const { data, error } = await session.db
    .from("privacy_requests")
    .insert({ requester_id: session.user.id, ...parsed.data })
    .select("id,status,created_at")
    .single();
  return error
    ? NextResponse.json(
        { error: "Não foi possível registrar a solicitação." },
        { status: 503 },
      )
    : NextResponse.json({ request: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const origin = originError(request);
  if (origin) return origin;
  const session = await context();
  if (!session)
    return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
  if (!session.admin)
    return NextResponse.json(
      { error: "Acesso exclusivo do administrador." },
      { status: 403 },
    );
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Confira o andamento e a resposta." },
      { status: 400 },
    );
  const limited = await limitRequest(
    request,
    "privacy-review",
    session.user.id,
    30,
    3600,
  );
  if (limited) return limited;
  const { data, error } = await session.db
    .from("privacy_requests")
    .update({
      status: parsed.data.status,
      admin_note: parsed.data.admin_note,
      reviewed_by: session.user.id,
      updated_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.id)
    .select("id,status,updated_at")
    .single();
  return error
    ? NextResponse.json(
        { error: "Não foi possível atualizar a solicitação." },
        { status: 503 },
      )
    : NextResponse.json({ request: data });
}

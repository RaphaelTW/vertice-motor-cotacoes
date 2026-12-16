import { NextResponse } from "next/server";
import { z } from "zod";
import { sessionDb, adminDb } from "../../../lib/server";
import { limitRequest, originError } from "../../../lib/security";
async function authorized() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return false;
  const db = await sessionDb();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return false;
  const { data } = await db
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  return data?.role === "admin" ? user.id : null;
}
export async function GET(request: Request) {
  const actor = await authorized();
  if (!actor)
    return NextResponse.json(
      { error: "Acesso exclusivo do administrador." },
      { status: 403 },
    );
  const limited = await limitRequest(request, "users-list", actor, 60, 3600);
  if (limited) return limited;
  const { data, error } = await adminDb()
    .from("profiles")
    .select("id,name,phone,role")
    .order("name");
  return NextResponse.json(
    error ? { error: "Não foi possível listar os usuários." } : { users: data },
    { status: error ? 500 : 200 },
  );
}
export async function POST(request: Request) {
  const origin = originError(request);
  if (origin) return origin;
  const actor = await authorized();
  if (!actor)
    return NextResponse.json(
      { error: "Acesso exclusivo do administrador." },
      { status: 403 },
    );
  const limited = await limitRequest(request, "users-create", actor, 10, 3600);
  if (limited) return limited;
  const parsed = z
    .object({
      email: z.email(),
      password: z.string().min(12).max(100),
      name: z.string().trim().min(2).max(120),
      phone: z.string().regex(/^\+?[0-9 ()-]{8,25}$/),
      role: z.enum(["admin", "seller"]),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      {
        error:
          "Confira nome, e-mail, WhatsApp e senha de no mínimo 12 caracteres.",
      },
      { status: 400 },
    );
  const { email, password, name, phone, role } = parsed.data;
  const db = adminDb();
  const { data, error } = await db.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name },
    app_metadata: { vertice_provisioned: true },
  });
  if (error || !data.user)
    return NextResponse.json(
      {
        error:
          "Não foi possível criar o acesso. Confira se o e-mail já existe.",
      },
      { status: 400 },
    );
  const { error: profileError } = await db
    .from("profiles")
    .update({ name, phone, role })
    .eq("id", data.user.id);
  if (profileError) {
    const { error: rollbackError } = await db.auth.admin.deleteUser(
      data.user.id,
    );
    return NextResponse.json(
      {
        error: rollbackError
          ? "Acesso criado como vendedor, mas o perfil não foi atualizado. Ajuste no Supabase."
          : "Não foi possível concluir a criação do acesso. Tente novamente.",
      },
      { status: 500 },
    );
  }
  const { error: auditError } = await db.from("audit_events").insert({
    actor_id: actor,
    operation: "create",
    entity: "profiles",
    record_id: data.user.id,
  });
  if (auditError) {
    const { error: rollbackError } = await db.auth.admin.deleteUser(
      data.user.id,
    );
    return NextResponse.json(
      {
        error: rollbackError
          ? "Acesso criado, mas a auditoria falhou. Confira o registro no Supabase."
          : "Não foi possível concluir a criação do acesso. Tente novamente.",
      },
      { status: 503 },
    );
  }
  return NextResponse.json({ ok: true });
}

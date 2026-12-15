import { NextResponse } from "next/server";
import { sessionDb } from "../../../lib/server";
import seed from "../../../../data/dados.json";
export async function POST() {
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

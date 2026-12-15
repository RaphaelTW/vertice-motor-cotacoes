import { createClient } from "@supabase/supabase-js";
async function main() {
  const {
    NEXT_PUBLIC_SUPABASE_URL: url,
    SUPABASE_SERVICE_ROLE_KEY: key,
    ADMIN_EMAIL: email,
    ADMIN_PASSWORD: password,
    ADMIN_NAME: name,
    ADMIN_PHONE: phone,
  } = process.env;
  if (!url || !key || !email || !password || password.length < 12 || !name)
    throw new Error(
      "Configure URL, chave de serviço, ADMIN_EMAIL, ADMIN_PASSWORD (12+ caracteres) e ADMIN_NAME em .env.local.",
    );
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await db.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name },
    app_metadata: { vertice_provisioned: true },
  });
  if (error) throw error;
  const { error: profileError } = await db
    .from("profiles")
    .update({ name, phone: phone ?? "", role: "admin" })
    .eq("id", data.user.id);
  if (profileError) throw profileError;
  console.log(
    "Administrador criado. As credenciais permanecem no seu arquivo local.",
  );
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

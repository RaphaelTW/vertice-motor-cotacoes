import { createClient } from "@supabase/supabase-js";
import data from "../data/dados.json";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key)
  throw new Error("Configure .env.local com as credenciais do Supabase.");
const db = createClient(url, key, { auth: { persistSession: false } });
async function main() {
  const { error } = await db.from("catalog").insert({ id: 1, data });
  if (error) throw error;
  console.log("Tabelas oficiais importadas.");
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

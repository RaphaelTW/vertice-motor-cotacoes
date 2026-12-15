import { notFound } from "next/navigation";
import { adminDb } from "../../../lib/server";
import { Proposal, type Snapshot } from "../../../components/proposal";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Sua proposta | Vértice",
  robots: { index: false, follow: false },
};
export default async function PublicProposal({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(token) || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    notFound();
  const { data, error } = await adminDb()
    .from("quotes")
    .select("number,snapshot")
    .eq("public_token", token)
    .single();
  if (error || !data) notFound();
  return (
    <main className="proposal-page">
      <Proposal snapshot={data.snapshot as Snapshot} number={data.number} />
    </main>
  );
}

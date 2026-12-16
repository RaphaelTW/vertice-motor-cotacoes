import { notFound } from "next/navigation";
import { adminDb } from "../../../lib/server";
import { Proposal, type Snapshot } from "../../../components/proposal";
import { Brand } from "../../../components/ui";
import { proposalExpired } from "../../../lib/proposal-expiry";
import { toPublicProposal } from "../../../lib/public-proposal";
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
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      token,
    ) ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  )
    notFound();
  const { data, error } = await adminDb()
    .from("quotes")
    .select("number,snapshot")
    .eq("public_token", token)
    .single();
  if (error || !data) notFound();
  const snapshot = data.snapshot as Snapshot;
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Sao_Paulo",
  });
  if (proposalExpired(snapshot, today))
    return (
      <main className="manual-page expired-proposal">
        <Brand />
        <h1>Esta proposta expirou.</h1>
        <p>
          Peça ao consultor uma nova cotação para consultar condições
          atualizadas.
        </p>
        <a href="/" className="text-link">
          Voltar ao Vértice
        </a>
      </main>
    );
  return (
    <main className="proposal-page">
      <Proposal snapshot={toPublicProposal(snapshot)} number={data.number} />
    </main>
  );
}

import type { ProposalSnapshot, Snapshot } from "../components/proposal";

export function toPublicProposal(snapshot: Snapshot): ProposalSnapshot {
  return {
    input: {
      marca: snapshot.input.marca,
      modelo: snapshot.input.modelo,
      ano_modelo: snapshot.input.ano_modelo,
      uf: snapshot.input.uf,
      valor_fipe_centavos: snapshot.input.valor_fipe_centavos,
    },
    customer: {
      nome: snapshot.customer.nome.trim().split(/\s+/)[0],
      placa: snapshot.customer.placa.slice(0, 3),
    },
    result: snapshot.result,
    seller: snapshot.seller,
  };
}

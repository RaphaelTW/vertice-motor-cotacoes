import data from "../../../data/dados.json";
import { Workspace } from "../../components/workspace";
import type { Catalog, QuoteInput } from "../../lib/engine";
export const metadata = { title: "Laboratório de cotações | Vértice" };
export default function Lab() {
  return (
    <Workspace
      labCatalog={data as unknown as Catalog}
      cases={data.casos_de_conferencia.casos.map((c) => ({
        id: c.id,
        titulo: c.titulo,
        entrada: c.entrada as QuoteInput,
      }))}
    />
  );
}

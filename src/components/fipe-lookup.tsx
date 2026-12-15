"use client";
import { useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { Select, Notice, secondary } from "./ui";
import type { QuoteInput } from "../lib/engine";
type Item = { code: string; name: string };
export function FipeLookup({
  type,
  onSelect,
}: {
  type: QuoteInput["tipo"];
  onSelect: (patch: Partial<QuoteInput>) => void;
}) {
  const [brands, setBrands] = useState<Item[]>([]),
    [models, setModels] = useState<Item[]>([]),
    [years, setYears] = useState<Item[]>([]),
    [brand, setBrand] = useState(""),
    [model, setModel] = useState(""),
    [year, setYear] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const root =
    "https://fipe.parallelum.com.br/api/v2/" +
    { carro: "cars", moto: "motorcycles", caminhao: "trucks" }[type];
  async function read(path: string) {
    setBusy(true);
    setError("");
    try {
      const r = await fetch(root + path, {
        signal: AbortSignal.timeout(12000),
      });
      if (!r.ok)
        throw new Error(
          "A FIPE está indisponível ou atingiu o limite de consultas. Preencha os campos manualmente.",
        );
      return await r.json();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Não foi possível consultar a FIPE. Preencha manualmente.",
      );
      return null;
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="fipe-lookup">
      <summary>
        <MagnifyingGlass /> Buscar na tabela FIPE{" "}
        <span className="muted">(opcional)</span>
      </summary>
      <p className="muted">
        Consulte o valor atual ou preencha manualmente abaixo. A consulta não
        altera a data da cotação.
      </p>
      {!brands.length ? (
        <button
          type="button"
          className={secondary}
          disabled={busy}
          onClick={async () => {
            const d = await read("/brands");
            if (d) setBrands(d);
          }}
        >
          {busy ? "Consultando…" : "Carregar marcas"}
        </button>
      ) : (
        <div className="form-grid">
          <Select
            label="Marca FIPE"
            value={brand}
            disabled={busy}
            onChange={async (e) => {
              const code = e.target.value;
              setBrand(code);
              setModel("");
              setYear("");
              setModels([]);
              setYears([]);
              const d = await read("/brands/" + code + "/models");
              if (d) setModels(d);
            }}
          >
            <option value="">Selecione</option>
            {brands.map((i) => (
              <option key={i.code} value={i.code}>
                {i.name}
              </option>
            ))}
          </Select>
          {models.length > 0 && (
            <Select
              label="Modelo FIPE"
              value={model}
              disabled={busy}
              onChange={async (e) => {
                const code = e.target.value;
                setModel(code);
                setYear("");
                setYears([]);
                const d = await read(
                  "/brands/" + brand + "/models/" + code + "/years",
                );
                if (d) setYears(d);
              }}
            >
              <option value="">Selecione</option>
              {models.map((i) => (
                <option key={i.code} value={i.code}>
                  {i.name}
                </option>
              ))}
            </Select>
          )}
          {years.length > 0 && (
            <Select
              label="Ano / combustível FIPE"
              value={year}
              disabled={busy}
              onChange={async (e) => {
                const code = e.target.value;
                setYear(code);
                const d = await read(
                  "/brands/" + brand + "/models/" + model + "/years/" + code,
                );
                if (d) {
                  const cents = Number(String(d.price).replace(/[^0-9]/g, ""));
                  if (!Number.isSafeInteger(cents) || cents <= 0) {
                    setError(
                      "A FIPE retornou um valor inválido. Informe manualmente.",
                    );
                    return;
                  }
                  onSelect({
                    marca: d.brand,
                    modelo: d.model,
                    ano_modelo:
                      d.modelYear === 32000
                        ? new Date().getFullYear() + 1
                        : d.modelYear,
                    valor_fipe_centavos: cents,
                  });
                }
              }}
            >
              <option value="">Selecione</option>
              {years.map((i) => (
                <option key={i.code} value={i.code}>
                  {i.name}
                </option>
              ))}
            </Select>
          )}
        </div>
      )}
      {error && <Notice>{error}</Notice>}
    </details>
  );
}

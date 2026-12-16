import type { DriveStep } from "driver.js";

const content = [
  [
    "intro",
    "Conhecendo o Vértice",
    "Gerencie negociações, calcule valores e gere propostas de proteção veicular.",
  ],
  [
    "access",
    "Acesso ao sistema",
    "Entre com o e-mail e a senha da equipe. O laboratório permite explorar os cálculos sem login.",
  ],
  [
    "customer",
    "Nova negociação e cliente",
    "Selecione Nova negociação, informe nome, celular com DDD, e-mail e a base comercial.",
  ],
  [
    "vehicle",
    "Dados do veículo",
    "Confira tipo, placa, marca, versão, ano, estado de circulação e data da cotação.",
  ],
  [
    "fipe",
    "Valor FIPE",
    "Busque o preço pela consulta FIPE ou digite o valor manualmente, inclusive se a consulta estiver indisponível.",
  ],
  [
    "plans",
    "Compare e personalize",
    "Compare mensalidade, participação e serviços. Escolha adicionais, cupom permitido e o valor da adesão.",
  ],
  [
    "unavailable",
    "Veículos fora da tabela",
    "Leia o motivo da indisponibilidade. O resultado também pode ser registrado para acompanhamento.",
  ],
  [
    "issue",
    "Emita a cotação",
    "Confira a prévia e escolha Emitir e gerar link. Os valores ficam preservados no momento da emissão.",
  ],
  [
    "proposal",
    "Compartilhe a proposta",
    "O cliente acessa o link sem login, pelo celular, e pode imprimir ou salvar como PDF.",
  ],
  [
    "pipeline",
    "Acompanhe a negociação",
    "Atualize a etapa no funil comercial. Ao registrar uma perda, informe o motivo.",
  ],
  [
    "appearance",
    "Aparência e privacidade",
    "Escolha o tema em Ajustes. As preferências opcionais só são lembradas com sua autorização.",
  ],
] as const;

export function manualSteps(): DriveStep[] {
  return content
    .filter(([id]) => document.querySelector(`[data-tour="manual-${id}"]`))
    .map(([id, title, description]) => ({
      element: `[data-tour="manual-${id}"]`,
      popover: { title, description, side: "bottom", align: "start" },
    }));
}

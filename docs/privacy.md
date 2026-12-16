# Privacidade e consentimento

Este documento descreve controles técnicos do projeto de avaliação Vértice. Não afirma conformidade integral com a LGPD. O controlador e sua assessoria jurídica devem validar bases legais, identificação, canais, contratos, retenção e atendimento antes do uso comercial.

## Finalidades e bases a validar

| Tratamento | Finalidade | Hipótese a confirmar pelo controlador |
|---|---|---|
| Contas e sessões | Autenticar e limitar acesso da equipe | Execução contratual, legítimo interesse ou outra hipótese aplicável ao vínculo da equipe |
| Cliente, veículo, cotação e negociação | Preparar proposta solicitada e acompanhar a negociação | Procedimentos preliminares a contrato, quando solicitados pelo titular; analisar casos concretos |
| Auditoria e segurança | Detectar abuso e registrar alterações relevantes | Legítimo interesse sujeito a balanceamento, obrigação legal ou exercício regular de direitos, conforme o caso |
| Tema e menu | Lembrar preferências de interface | Consentimento opcional, específico e revogável |
| Pedidos de privacidade | Receber, analisar e responder direitos dos titulares | Cumprimento de obrigações legais e exercício regular de direitos, conforme avaliação |

O aviso de preferências não serve de autorização para o tratamento comercial dos dados do cliente. A interface de pedido autenticado atende contas da equipe; o controlador precisa de canal externo e verificação de identidade para titulares sem conta.

## Armazenamento opcional

- `vertice.consent`: versão `2026-12-15`, categorias autorizadas e data da escolha. Só é gravado quando alguma categoria é aceita.
- `vertice.appearance`: salvo apenas com autorização de aparência.
- `vertice.sidebar-closed`: salvo apenas com autorização do menu.
- `vertice.storage-notice`: chave legada removida; seu antigo valor não vale como consentimento.

`src/lib/privacy-storage.ts` centraliza leitura, gravação, limpeza e sincronização entre abas. O script inicial em `layout.tsx` só lê o tema se houver consentimento vigente; assim evita flash de tema incorreto. Sem autorização, as escolhas permanecem apenas na memória da página. Rejeitar ou revogar remove as chaves opcionais do Vértice, sem usar `localStorage.clear()`; a rejeição não é armazenada. Ao atualizar a página, o aviso retorna, tema volta ao automático e menu ao estado padrão. Uma versão antiga da política invalida a autorização anterior e remove as chaves opcionais na próxima hidratação. Cookies do Supabase Auth são essenciais para a sessão e continuam funcionando após rejeição.

## Pedidos dos titulares

`privacy_requests` recebe pedidos de acesso, correção, exclusão e anonimização. RLS limita a leitura ao próprio solicitante ou administrador; apenas administrador atualiza andamento e resposta. A API `/api/privacy-requests` valida a sessão, entradas e origem das mutações, além de limitar tentativas no PostgreSQL. Em Ajustes, a equipe consulta o próprio histórico e o administrador trata os pedidos.

Não há exclusão automática de cotações. O snapshot comercial é imutável e contém dados pessoais; pedidos de exclusão/anonimização exigem análise das obrigações de retenção, base legal, backups e forma de preservar valores comerciais. O estado `resolved` registra uma decisão administrativa, mas a aplicação ainda não executa anonimização técnica dos snapshots. Essa etapa depende de política e procedimento aprovados pelo controlador. Não marque um pedido como concluído antes de executar e documentar a medida cabível fora desse fluxo.

## Documentos publicados

- `/privacidade`: dados, finalidades, bases a confirmar, terceiros, proposta pública, direitos e pendências de identificação do controlador.
- `/cookies`: categorias essenciais e opcionais, escolha e revogação.
- `/termos`: regras de uso do projeto de avaliação e pendências contratuais.

Fontes: [LGPD no Planalto](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) e [guia da ANPD sobre cookies](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/processo-guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf).

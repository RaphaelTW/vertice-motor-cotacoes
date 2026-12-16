# Auditoria técnica e funcional pré-entrega — Vértice

> **Atualização de 16/12/2026:** as pendências de autenticação por senha e de fluxo comercial descritas no corte histórico abaixo foram verificadas positivamente em produção. O checklist da entrega encontra-se em [conferência de entrega](delivery-check.md), e o novo [manual ilustrado](../MANUAL.md) contém capturas da sessão autenticada. O texto original foi preservado como histórico.

**Corte:** 15/12/2026, horário de São Paulo. **Base:** `origin/main` em `c6e5c2c` (v1.5.1). **Correções:** branch `chore/final-audit`. **Produção:** [vertice-motor-cotacoes.vercel.app](https://vertice-motor-cotacoes.vercel.app). **Fonte de requisitos:** manual oficial *Teste Motor de Cotações* (páginas 2–8), `docs/playbook.md` e `data/dados.json`.

Esta auditoria leu o manual oficial, as regras, o catálogo, a documentação, as migrations, os testes, o histórico Git e a configuração de publicação. Os testes locais usaram uma worktree isolada. As consultas desta auditoria à produção foram somente de leitura. **No corte inicial**, as correções ainda não estavam publicadas e nenhum merge, deploy ou alteração no banco de produção tinha sido feito. A atualização após a publicação está no fim do documento.

**Legenda:** A = aprovado com a evidência indicada; P = parcialmente atendido ou validado apenas em parte; NV = não verificado; R = reprovado na versão publicada. Um teste local do laboratório não equivale a um teste do fluxo autenticado.

## Resumo executivo

- O motor reproduz os dez casos oficiais com comparação de todos os campos esperados e passou nos testes adicionais de vigência, limites, regional e ano. O catálogo de produção é igual ao arquivo oficial, com 5 regionais, 8 bases, 6 categorias, 26 serviços, 5 adicionais, 3 planos, 6 tabelas e 298 faixas.
- A aplicação, o manual e a proposta pública estão acessíveis. A proposta existente abriu sem login em celular e desktop, com `no-store`, `noindex`, `Referrer-Policy: no-referrer`, botão de impressão e link de WhatsApp. E-mail, telefone e placa completos do cliente não apareceram no HTML.
- Autenticação, RLS, emissão transacional, snapshot imutável, idempotência e consentimento têm implementação e testes locais. Em sessão anterior, acessos de administrador e vendedor por link de autenticação foram verificados no Supabase hospedado. **Ainda faltam as credenciais de avaliação e a verificação positiva do login por senha dos dois perfis.**
- **P1 corrigido na branch:** o editor aceitava participação percentual sem `bps`, faixas sobrepostas e plano sem composição regional; uma configuração assim podia quebrar ou distorcer cotações. O servidor agora recusa esses dados. A regra R4 permite sobreposição de *vigências* e escolhe a tabela com início mais recente; isso foi preservado.
- **P2 corrigidos na branch:** a imagem da marca alargava manual e páginas legais para 466 px em uma tela de 390 px; textos de instalação, tema e gestão de usuários estavam desatualizados; `format:check` falhava no checkout Windows por CRLF.
- Permanecem sem prova em produção, nesta auditoria: login positivo por senha de administrador e vendedor, edição administrativa com persistência, emissão de P06/P09 pela interface autenticada e entrega privada dos acessos ao avaliador. Por instrução do pedido, a produção não foi modificada para criar essa prova.

## Matriz de requisitos

| Requisito | Fonte | Evidência | Status | Prioridade |
|---|---|---|---|---|
| Aplicação pública sem instalação | Manual p. 2 | `/`, `/laboratorio`, `/manual` e documentos responderam 200 em HTTPS | A | P0 |
| Repositório público e IA no histórico | Manual pp. 2, 8 | GitHub público; commits de implementação registram coautoria do Codex; histórico preservado | A | P0 |
| README e manual ilustrado | Manual pp. 2, 8 | `README.md`, `/manual` e três capturas do laboratório; textos corrigidos nesta branch | A na branch; P em produção | P0/P2 |
| Acessos de teste para ambos os perfis | Manual pp. 2, 8 | Não encontrados no repositório, como deve ser; envio privado ao avaliador não comprovado | NV | P0 |
| Login positivo por senha de admin e vendedor | Manual p. 2 | Usuários existem; sessões por link de autenticação e RLS foram verificadas antes; senha correta não foi fornecida | NV | P0 |
| Acesso anônimo às áreas restritas bloqueado | Manual p. 2 | `/api/quote` respondeu 401; testes de RLS e autorização passaram | A | P0 |
| Proposta abre sem login | Manual pp. 2, 6 | Proposta existente respondeu 200 em navegação anônima a 390 e 1366 px; token inválido respondeu 404 | A | P0 |
| Cliente, veículo, base e etapas da cotação | Manual p. 3 | Campos, validações e retorno de etapa inspecionados; laboratório percorreu P01; sessão autenticada completa não repetida nesta auditoria | P | P0 |
| Planos, adicionais, cupom e adesão | Manual p. 3; R12–R24 | P01–P10, testes de conflito, adesão zero e E2E do laboratório | A no motor; P no fluxo hospedado | P1 |
| Emissão, número, persistência e histórico | Manual p. 3; R26 | `create_quote` transacional, RLS e snapshot testados em PostgreSQL; produção contém uma cotação; interface autenticada não repetida | P | P0 |
| P06/P09 fora da tabela são graváveis | R8, R11, R26 | Resultado oficial calculado e `create_quote` gravou ambos com motivo e negociação em PGlite; fluxo hospedado não executado | P | P0 |
| Funil, movimentação e perda | Manual p. 3 | Etapas, `loss_reason` e RLS na migration; mudança para Venda passou em PGlite; interface hospedada não repetida | P | P1 |
| Configuração administrativa protegida | Manual p. 4 | `PATCH /api/catalog` exige admin; vendedor bloqueado por RLS; revisão evita sobrescrever edição concorrente | A na autorização; P na edição hospedada | P1 |
| Edição de regionais, bases, serviços, adicionais, planos e tabelas | Manual p. 4 | Editor JSON por seção e gravação pela API; validação reforçada nesta branch; persistência de cada seção em produção não executada | P | P1 |
| Catálogo oficial importado | Manual pp. 4–5 | JSONB de produção idêntico ao `data/dados.json`; contagens conferidas por consulta SQL | A | P0 |
| Regras R1–R26 e casos P01–P10 | Playbook §7–8; manual p. 7 | `calculate`, `tests/engine.test.ts`, `tests/database.test.ts`; 36 testes locais aprovados | A no motor | P0 |
| FIPE e alternativa manual | Manual p. 5 | API v2 respondeu para marcas, modelos, anos e preço; componente tem timeout e entrada manual; limite 429 não provocado | P | P2 |
| Documento comercial e validade | Manual p. 6; R25 | Proposta anônima verificada; PDF de 3 páginas gerado; expiração e minimização de dados testadas | A | P1 |
| Celular, marca e temas | Manual pp. 2, 6 | Login/laboratório em seis larguras e dois esquemas; proposta em 390 px; documentos tinham overflow em produção, corrigido localmente | P em produção; A na branch para as rotas testadas | P2 |
| Consentimento e revogação | Requisito adicional LGPD | E2E de rejeição, aceitação, personalização, tema e revogação; política revisada | A | P1 |
| Segredos, RLS e headers | Manual p. 2; requisito de segurança | `.env` real não rastreado; RLS em seis tabelas; CSP, HSTS, XFO e Referrer-Policy em HTTPS; `npm audit` sem vulnerabilidades | A no escopo testado | P1 |

O número aproximado de 16 mil veículos do manual não representa 16 mil linhas de marcas: o JSON contém 472 grupos marca/categoria, 14.209 entradas de versão e 1.883 termos de família (16.092 padrões ao todo). Nenhum dado foi alterado para atingir a contagem.

## Matriz de rastreabilidade das regras

Em todas as linhas abaixo, o responsável pelo cálculo é `src/lib/engine.ts:calculate`, salvo onde outro arquivo ou função aparece. **Passou** significa teste local aprovado após a correção; não afirma execução autenticada de cada regra em produção.

| Regra | Comportamento e implementação | Teste / evidência | Resultado e pendência |
|---|---|---|---|
| R1 | Regional pela UF de circulação | P01–P10 | Passou |
| R2 | UF opcional só para base com uma regional | Teste de base única e UF obrigatória | Passou |
| R3 | Base existente e compatível com regional | Teste de base inválida e base restrita | Passou |
| R4 | Vigência inclusiva; início mais recente vence | P08 e teste da virada em 30/09 | Passou; vigências sobrepostas são válidas |
| R5 | Tipo restringe categoria; caminhão é direto | P03–P05 e inspeção de `calculate` | Passou; caminhão sem faixa é fora da tabela |
| R6 | Lista de veículos vinculada à tabela vigente | P08 e P01 | Passou |
| R7 | Marca/modelo normalizados | `normalize`; P10 (pontuação da marca) | Passou |
| R8 | Versão exata, família mais longa, desempate | P03, P04 e P09; inspeção da ordenação | Passou |
| R9 | Ano mínimo da marca | Teste adicional Ford Courier 1992 → cobertura desde 1993 | Passou |
| R10 | Faixa por categoria, duas pontas inclusivas | P02 e teste de R$ 15.000,01 | Passou; sobreposição de faixas agora recusada |
| R11 | Teto da categoria; sem cotar pelo teto | P06 e teste de moto acima de R$ 80 mil | Passou |
| R12 | Planos com preço na faixa e regional, em ordem | P01, P03 e P05 | Passou |
| R13 | Sem plano e escolha inválida geram erro | Testes de faixa sem mensalidade e plano inválido | Passou |
| R14 | Adesão da faixa ou padrão da tabela | P01–P10 | Passou |
| R15 | Participação fixa ou percentual em bps | P01, P02 e teste de catálogo inválido | Passou; validação reforçada |
| R16 | Rastreador informativo, sem preço extra | P01–P10, comparação de todos os campos esperados | Passou |
| R17 | Meio centavo para cima com `roundHalfUp`/BigInt | Teste exato e P01/P10 | Passou |
| R18 | Serviços da composição regional, em ordem | P01–P10, comparação de serviços | Passou; composição ausente agora recusada |
| R19 | Adicionais apenas da composição regional | P07 e inspeção de `calculate` | Passou |
| R20 | Adicional soma na mensalidade final, sem mudar original | P07 | Passou |
| R21 | Adicionais incompatíveis são recusados | Teste de conflito configurado | Passou |
| R22 | Cupom 5/10/15 após adicionais, só na mensalidade | P10, cupom inválido e E2E | Passou |
| R23 | Adesão negociada por plano, inclusive zero | Teste de adesão zero e P01–P10 | Passou |
| R24 | Mensalidade não é editada pelo usuário | `calculate` e `src/app/api/quote/route.ts` recalculam no servidor | Passou no código; chamada autenticada não repetida |
| R25 | Validade de sete dias | P01–P10 e `tests/privacy.test.ts`; `proposalExpired` | Passou |
| R26 | Número, snapshot imutável, motivo fora da tabela | `create_quote`, PGlite com P06/P09, mudança do catálogo, imutabilidade e idempotência | Passou localmente; emissão P06/P09 hospedada pendente |

## Casos oficiais P01–P10

`tests/engine.test.ts` usa as entradas completas e compara recursivamente **todos os campos** presentes em `casos_de_conferencia.casos[].esperado`: status, motivo/código, regional, tabela, categoria, faixa, planos, serviços, adicionais, mensalidade original e final, adesão, participação, vigência e escolha. A tabela resume os valores, sem substituir essa comparação.

| Caso | Esperado no manual e JSON | Obtido | Status |
|---|---|---|---|
| P01 | Essencial R$ 275,05; Principal R$ 329,05; participação R$ 5.448,03 | 275,05; 329,05; 5.448,03 | A |
| P02 | Essencial R$ 82,00; Principal R$ 121,92; participação R$ 1.500,00 | 82,00; 121,92; 1.500,00 | A |
| P03 | Principal R$ 495,40; participação R$ 6.957,16 | 495,40; 6.957,16 | A |
| P04 | Principal R$ 197,83; participação R$ 3.498,95 | 197,83; 3.498,95 | A |
| P05 | Motocicleta R$ 165,00; participação R$ 2.700,00 | 165,00; 2.700,00 | A |
| P06 | Fora da tabela, `acima_do_teto` | Fora da tabela, `acima_do_teto` | A no motor e PGlite; P na interface hospedada |
| P07 | Essencial R$ 260,94; Principal R$ 219,39; participação R$ 3.008,95 | 260,94; 219,39; 3.008,95 | A |
| P08 | Principal R$ 482,40; participação R$ 6.465,27; tabela anterior do Sudeste | 482,40; 6.465,27; `sudeste-2026-09-18` | A |
| P09 | Fora da tabela, `nao_coberto` | Fora da tabela, `nao_coberto` | A no motor e PGlite; P na interface hospedada |
| P10 | Essencial R$ 238,20; Principal R$ 297,81; participação R$ 6.366,78 | 238,20; 297,81; 6.366,78 | A |

O resumo da página 7 chama P09 de “sem plano”; o motivo preciso do JSON e da regra R8 é `nao_coberto`, pois o modelo não aparece na lista. A implementação segue a fonte de dados e o playbook.

## Fluxo comercial e administração

O formulário exige nome, celular, e-mail, base, placa, tipo, marca, modelo, ano, FIPE e UF conforme o fluxo. O laboratório demonstrou comparação lado a lado, adicional, cupom, prévia e temas. A rota de emissão autenticada recalcula com o catálogo do servidor e persiste por função SQL; não aceita mensalidade do navegador. A função SQL cria cotação e negociação na mesma transação, com `request_id` único; o snapshot não pode ser editado ou excluído. O teste PostgreSQL alterou o catálogo depois de uma emissão e confirmou o snapshot anterior intacto. P06 e P09 foram inseridos em uma transação de teste e preservaram seus motivos, com etapa inicial Cotação.

O editor administrativo permite alterar as seis seções exigidas em JSON e recusa modificações das listas de veículos e categorias, conforme o escopo do manual. O servidor exige perfil administrador e revisão atual. Depois da correção, também verifica participação, categoria, IDs dos planos na faixa, composição regional, datas reais, limites inteiros e faixas sobrepostas na mesma categoria. A edição continua menos acessível que formulários específicos e exige conhecimento do esquema. **Nenhuma edição administrativa foi aplicada no banco de produção durante esta auditoria.**

O funil contém Novo lead, Cotação, Em negociação, Venda e Perdida. A emissão inicia em Cotação; a aplicação não cria lead antes de cotar. Isso é uma limitação documentada, não uma etapa decorativa. O motivo de perda existe no banco e na interface. O histórico lista as 300 cotações mais recentes; consultas anteriores exigiriam outro mecanismo se esse volume for excedido.

A FIPE v2 respondeu a uma sequência de leitura de marcas, modelos, anos e preço (109 marcas, 554 modelos e 3 anos no exemplo consultado). O componente mostra estados de carregamento e erro e permite informar marca, modelo, ano e valor manualmente. O limite de requisições da API externa não foi provocado deliberadamente; a resistência a uma resposta 429 depende do tratamento de erro já implementado.

## Segurança e privacidade

- `src/lib/server.ts`, `src/lib/supabase.ts`, `src/proxy.ts` e as rotas de API separam chave pública e chave service role. Apenas variáveis `NEXT_PUBLIC_` são destinadas ao cliente. `.env.local` não é rastreado e não há `.env` real no histórico de arquivos encontrado. Uma inspeção automatizada completa de todos os blobs Git não foi executada.
- As tabelas `profiles`, `catalog`, `quotes`, `deals`, `privacy_requests` e `audit_events` estão com RLS habilitado no banco hospedado. Testes PGlite confirmam isolamento de vendedor, bloqueio de elevação de perfil e proibição de atualizar snapshots. Cadastro público é bloqueado pelo trigger de provisionamento.
- APIs sensíveis verificam usuário, papel e origem; alterações usam limites de taxa. A rota pública da proposta aceita token UUID, não lista propostas, desabilita cache e indexação e não envia o token como Referer. Uma proposta hospedada existente foi inspecionada sem reproduzir o token ou dados pessoais no relatório.
- Resposta HTTPS do manual apresentou CSP com nonce, HSTS, `X-Frame-Options: DENY` e `Referrer-Policy`. A proposta trouxe `no-store`, `noindex` e `no-referrer`; `/api/quote` sem sessão respondeu 401. `npm audit --audit-level=low` encontrou zero vulnerabilidades conhecidas nas dependências instaladas.
- `localStorage` de preferências está centralizado em `src/lib/privacy-storage.ts`. Os testes E2E confirmaram que rejeitar ou revogar não deixa preferência opcional, que o tema temporário volta ao automático após recarregar e que a escolha anterior é salva quando o usuário aceita. Não foram encontrados `sessionStorage`, IndexedDB, Cache Storage, service worker ou analytics no código da aplicação.
- Não houve teste destrutivo, de carga, tentativa de SQL injection em produção nem alteração de usuários, catálogo ou cotações hospedadas nesta auditoria. Sem credenciais de teste, não foi possível repetir chamadas diretas autenticadas de vendedor contra APIs administrativas nem comprovar login por senha.

**Riscos residuais no corte inicial:** a versão então publicada ainda não continha a validação reforçada do catálogo nem a correção de overflow. O controle de taxa depende do comportamento do endereço IP encaminhado pelo proxy. O link da proposta é uma capacidade de leitura: quem o recebe vê a proposta minimizada até a expiração. Pedidos de privacidade não apagam automaticamente snapshots imutáveis; o tratamento exige operação humana, como documentado.

## Qualidade visual e experiência

Pontuação **técnica simulada**, sem representar a avaliação da Pancore:

| Critério do manual | Nota de 0–2 | Evidência e limite |
|---|---:|---|
| Proposta com aparência de documento | 2 | Marca, número, blocos comerciais, preços, consultor, validade e ações; impressão gerou PDF de 3 páginas com texto selecionável |
| Funcionamento no celular | 1 | Login e laboratório sem overflow em 320, 390, 768, 1024, 1366 e 1920 px, claro/escuro; proposta cabe em 390 px. Manual e páginas legais alargavam a produção em 390 px; corrigido na branch |
| Consistência visual | 2 | Puppertino, Phosphor, logotipo e temas coerentes nas telas públicas examinadas; sem redesenho nesta branch |
| Fluxo pensado para quem vende | 1 | Comparação, personalização e compartilhamento claros no laboratório; fluxo autenticado inteiro e edição administrativa não foram percorridos com senha nesta auditoria |
| **Total simulado** | **6/8** | A pontuação depende da publicação das correções e de conferência autenticada |

O manual público tem imagens atuais do laboratório, identificadas como tal em `docs/manual.md`. Ele ensina o fluxo completo, mas as imagens não substituem capturas de uma sessão comercial autenticada. O logo PNG tem cerca de 1,42 MB; a resposta HTML sem compressão de `/laboratorio` mediu cerca de 662 KB por incluir o catálogo. São oportunidades P2 de desempenho, sem medição Lighthouse nem alteração de ativos nesta branch. A área autenticada não recebeu auditoria visual completa por falta de credenciais. A rota `/design-system` foi verificada como índice, não como tela comercial.

## Execução técnica

| Verificação | Resultado |
|---|---|
| `npm ci` em worktree limpa, Node 22.24.0 | Aprovado; zero vulnerabilidades relatadas na instalação |
| `npm test` | 36/36 aprovados, inclusive P01–P10, PostgreSQL/PGlite, privacidade e novas bordas |
| `npm run typecheck` | Aprovado |
| `npm run build` | Aprovado com Next.js 16.5.1; rotas geradas |
| `npm run test:e2e` | 5/5 aprovados; laboratório, consentimento, páginas públicas, API anônima e largura móvel |
| `npm run format:check` | Aprovado após adequação a CRLF no Windows |
| `npm audit --audit-level=low` | Zero vulnerabilidades |
| `npm run lint` | Não existe script; não foi inventado |
| GitHub Actions na `main` | Última execução consultada [aprovada](https://github.com/RaphaelTW/vertice-motor-cotacoes/actions/runs/49685495038) em `c6e5c2c` |
| GitHub Actions na branch de auditoria | [Execução do push](https://github.com/RaphaelTW/vertice-motor-cotacoes/actions/runs/49693451528) e [execução da PR](https://github.com/RaphaelTW/vertice-motor-cotacoes/actions/runs/49693491121) aprovadas em `61cb3c8` |
| Lighthouse e fluxo autenticado hospedado | Não executados; sem pontuações ou aprovações presumidas |

**Arquivos alterados:** `src/lib/catalog-validation.ts`, `src/app/vertice.css`, `src/app/manual/page.tsx`, `src/components/catalog-editor.tsx`, `tests/catalog-validation.test.ts`, `tests/engine.test.ts`, `tests/database.test.ts`, `tests/e2e/flow.spec.ts`, `README.md`, `docs/architecture.md`, `package.json` e este relatório. **Migrations adicionais:** nenhuma. **Fontes oficiais alteradas:** nenhuma.

## Parecer e checklist final

**NÃO APTO PARA ENTREGA, pelo critério conservador solicitado no corte inicial.** Não foi encontrada falha dos cálculos oficiais; a classificação decorre dos critérios eliminatórios ainda sem prova: login positivo por senha e disponibilização dos acessos de avaliação para os dois perfis, além da ausência de teste autenticado completo de emissão em produção. Naquele momento, as correções P1/P2 permaneciam apenas na branch. A atualização após publicação consta ao fim; a classificação ainda depende de comprovar os acessos e o fluxo, sem necessidade de reimplementar o sistema.

| Item da página 8 e complementos | Estado |
|---|---|
| Aplicação abre em aba anônima | ☑ |
| Login de teste por senha funciona | ☐ não verificado |
| Repositório público e commits com IA | ☑ |
| Nenhuma chave secreta rastreada nos arquivos examinados | ☑ |
| Configurações protegidas no backend | ☑; edição hospedada não repetida |
| Tabelas oficiais carregadas e dez casos corretos ao centavo | ☑ |
| Fluxo completo do cliente até a proposta | ☐ falta repetição autenticada de ponta a ponta |
| Todos os botões possuem ações reais | ☐ telas autenticadas não percorridas integralmente |
| Proposta pública sem login e no celular | ☑ |
| README e manual ilustrado | ☑ na branch; publicar correções |
| Acesso privado de admin e vendedor ao avaliador | ☐ não comprovado |
| Consentimento, rejeição sem preferência, persistência autorizada e revogação | ☑ em E2E |
| Documentos de privacidade coerentes, segurança e ausência de regressão local | ☑ no escopo descrito |
| Marca, Puppertino, Phosphor e temas preservados | ☑ |

**Próximas verificações necessárias:** revisar e publicar a branch após aprovação; fornecer credenciais de avaliação por canal privado; executar login positivo dos dois perfis em aba anônima; percorrer emissão e funil reais com contas de teste; gravar P06/P09 em ambiente autorizado e conferir seus motivos no histórico; testar edição de cada seção administrativa e o bloqueio do vendedor; reconferir manual e documentos a 390 px após o deploy. Não enviar senhas ao Git ou ao relatório.

A publicação anterior foi feita pela CLI da Vercel. Confirme explicitamente o novo deploy: o sucesso do GitHub Actions ou um merge, isoladamente, não comprova que a versão auditada está no ar.

## Atualização após a auditoria

Em 15/12/2026, a [PR #2](https://github.com/RaphaelTW/vertice-motor-cotacoes/pull/2) foi incorporada à `main`. As correções saíram primeiro na v1.5.2. Uma verificação adicional encontrou overflow no Design System em 320 px; a v1.5.3 corrigiu esse caso e ampliou o teste E2E para 320 e 390 px. O [CI do commit v1.5.3](https://github.com/RaphaelTW/vertice-motor-cotacoes/actions/runs/49704563687) passou.

A v1.5.3 foi publicada pela CLI na Vercel e o deploy [ficou pronto](https://vercel.com/raphaeltws-projects/vertice-motor-cotacoes/DJg1ZsnmwABS8gmb6wGqFG1Kw2ka) no domínio de produção. Uma navegação anônima verificou 28 combinações de rotas públicas, 320/390 px e temas claro/escuro sem overflow. O laboratório publicado recalculou P01 com R$ 275,05, R$ 329,05 e participação de R$ 5.448,03. A proposta existente respondeu 200 sem login, mantendo `no-store`, `noindex`, `no-referrer` e sem expor e-mail, telefone ou placa completos do cliente. O catálogo hospedado continuou idêntico ao JSON oficial; nenhuma migration ou mutação de dados foi aplicada nesta publicação.

O parecer conservador sobre a **entrega completa** continua condicionado aos acessos de teste e à validação positiva do login por senha de administrador e vendedor, assim como à repetição do fluxo autenticado de ponta a ponta. A publicação das correções resolve os problemas de código e de layout identificados; não substitui essas verificações pendentes.

# 1.6.0 — Manual interativo

- Rapha com três avatares PNG e onze etapas Driver.js no manual existente.
- Início voluntário, apresentação, navegação, cancelamento, conclusão e reinício.
- Layout responsivo com cores do sistema, foco, teclado e redução de movimento.
- Estado somente em memória, sem armazenamento opcional adicional.
- Quatro cenários Playwright adicionados.

# Histórico de versões — Vértice

Este arquivo relaciona os commits do projeto por versão. As versões `v0.1.0` a `v1.5.0` têm tags no Git. A `v1.5.1` corrige a exposição de dados do cliente na serialização da proposta pública.

## v1.5.3 — 2026-12-15

- `3c82a28` — `fix(ui): contain design system cards on narrow screens` — o índice público deixa de alargar a página de 320 px para 346 px. Os cartões agora podem encolher dentro da grade sem afetar a disposição em telas maiores.
- O teste de navegador verifica manual, políticas e Design System em 320 e 390 px.

## v1.5.2 — 2026-12-15

- `8173984` — `fix(catalog): reject invalid pricing configurations` — impede participação sem taxa, faixas de preço sobrepostas e planos sem composição regional; amplia os testes de regras e de persistência.
- `a050743` — `fix(ui): repair mobile documents and update setup guidance` — elimina rolagem horizontal no manual e nos documentos públicos, atualiza orientações administrativas e de instalação e estabiliza a verificação de formatação no Windows.
- `61cb3c8` e `5c9c396` — `docs(audit)` — registram a auditoria pré-entrega, a matriz R1–R26, os casos oficiais e o resultado do CI remoto.
- `c65f837` — merge da PR #2 na `main`, com os testes locais e o GitHub Actions aprovados. Nenhuma migration adicional foi necessária.
- `75a56ab` — `chore(release): prepare v1.5.2 audit fixes` — atualiza `package.json`, lockfile e este histórico para a primeira publicação das correções.

## v1.5.1 — 2026-12-15

- A proposta pública envia ao navegador apenas o primeiro nome e os três primeiros caracteres da placa do cliente. E-mail, celular, sobrenome e placa completa não entram no HTML nem no payload dos componentes.
- Teste de regressão para os dados enviados à proposta. Validação local com proposta existente confirmou ausência dos dados do cliente e manutenção do contato do consultor.

## v1.5.0 — 2026-12-15

- `8149801` — `feat(security): add durable database controls and headers` — migration incremental com pedidos de privacidade, auditoria, rate limit no PostgreSQL, emissão idempotente, CSP com nonce e cabeçalhos de segurança.
- `545f342` — `feat(quote): preserve idempotent snapshots and expire public links` — repetição de emissão retorna o resultado original; catálogo recebe revisão concorrente; proposta expirada é bloqueada no servidor e expõe menos dados pessoais.
- `4f762ed` — `feat(security): protect login and team mutations` — login e alterações de usuários, negociações e pedidos de privacidade passam por APIs autorizadas e limitadas.
- `08883cc` — `feat(privacy): gate optional storage with versioned consent` — tema e menu só persistem após consentimento versionado; rejeição limpa preferências opcionais e sincroniza abas.
- `52f6890` — `feat(lgpd): add privacy center and legal pages` — central de privacidade em Ajustes, solicitações persistidas e páginas `/privacidade`, `/cookies` e `/termos`.
- `29570c5` — `test(privacy): cover consent, access and database integrity` — testes de consentimento, RLS, auditoria, idempotência, proposta e fluxo de navegador; preservados os dez casos oficiais.
- `2b08dc1` — `docs: explain privacy controls and deployment steps` — documentação de privacidade, segurança, migration, implantação e limites legais/operacionais.
- `bf05f7e` — `chore(release): prepare v1.5.0` — histórico de versões e atualização de `package.json` e `package-lock.json` para 1.5.0.
- `ae60900` — `test(e2e): accept unconfigured CI login state` — valida a tela de entrada com e sem configuração do Supabase; os quatro testes E2E passaram no CI.
- `b3c25f8` — merge do PR #1 na `main`, preservando os commits anteriores.
- Atualização das três capturas do manual público para a interface da v1.5.0.

## v1.4.1 — 2026-12-15

- `aaee4df` — `fix: match frosted login material and compact sidebar controls` — login com efeito fosco azul e verde; botões e ajuda da barra lateral compactados.

## v1.4.0 — 2026-12-15

- `41146a1` — `feat: apply adaptive blue glass surfaces and animated avatar` — superfícies de vidro azul adaptativas e avatar animado.

## v1.3.1 — 2026-12-15

- `64ada80` — `fix: space settings cards and restore frosted login artwork` — espaçamento dos cartões de Ajustes e restauração da arte fosca no login.

## v1.3.0 — 2026-12-15

- `af24639` — `feat: streamline page headings and keep sidebar sign-out accessible` — títulos de página simplificados e saída da conta acessível na barra lateral.

## v1.2.0 — 2026-12-15

- `1fe40c5` — `feat: add collapsible navigation and instant theme controls` — navegação recolhível, troca imediata de tema e aviso de armazenamento da versão anterior.

## v1.1.0 — 2026-12-15

- `5c6d539` — `feat: refresh branding and compact light login with MIT license` — identidade visual, logo, favicon, login claro responsivo e licença MIT.

## v1.0.0 — 2026-12-15

- `e2009dc` — `feat: show application version in settings` — número da versão exibido na tela Ajustes.

## v0.2.1 — 2026-12-15

- `37cccb2` — `docs: align installation guide with protected administrator provisioning` — guia de instalação alinhado ao provisionamento protegido do administrador.

## v0.2.0 — 2026-12-15

- `1994e4f` — `feat: connect production Supabase and secure team account provisioning` — integração com Supabase e criação protegida de acessos da equipe.

## v0.1.2 — 2026-12-15

- `3332475` — `docs: add production app and illustrated guide links` — links da aplicação publicada e do manual ilustrado.

## v0.1.1 — 2026-12-15

- `bad5c34` — `test: validate PostgreSQL policies and immutable quotation storage` — testes das políticas do PostgreSQL e da imutabilidade das cotações.

## v0.1.0 — 2026-12-15

- `2f99c19` — `feat: build Vertice quotation engine and responsive Puppertino workspace` — motor de cotações e espaço comercial responsivo com Puppertino.

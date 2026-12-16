# Vértice — Motor de cotações

> **Privacidade:** a versão publicada inclui consentimento opcional, central de privacidade, auditoria e proteções adicionais. As migrations 001–003 já estão aplicadas no ambiente publicado; em uma instalação nova, execute-as na ordem indicada abaixo. Consulte [privacidade](docs/privacy.md) e [segurança](docs/security.md). O projeto é uma avaliação técnica; uso comercial exige identificação do controlador e validação jurídica/operacional.

Proteção veicular com interface inspirada no iOS, construída com Next.js, TypeScript, Puppertino 2.0 e Supabase. Temas claro, escuro e automático, fluxo responsivo, motor com as regras R1–R26 e manual ilustrado.

[Aplicativo publicado](https://vertice-motor-cotacoes.vercel.app) · [Manual ilustrado](https://vertice-motor-cotacoes.vercel.app/manual) · [Laboratório](https://vertice-motor-cotacoes.vercel.app/laboratorio) · [Classes Puppertino](https://vertice-motor-cotacoes.vercel.app/design-system)

**Estado da entrega:** publicado e conectado ao Supabase Free. Validados login de administrador e vendedor, cálculo no servidor, gravação, proposta pública com WhatsApp, layout móvel e permissões. Os dez casos oficiais passam ao centavo.

## Rodar localmente

Use Node.js 22 LTS.

```sh
npm ci
npm run dev
```

Abra http://localhost:3000. Sem variáveis, a tela inicial explica a configuração e oferece o laboratório público em `/laboratorio`. Ele usa os dados oficiais, não salva dados pessoais nem substitui o fluxo autenticado.

## Conectar o Supabase gratuito

1. Crie um projeto no plano Free.
2. Execute `supabase/migrations/001_initial.sql`, `002_signup_guard.sql` e `003_privacy_security.sql` no SQL Editor, nessa ordem. Em um banco existente, aplique apenas a migration ainda pendente.
3. Copie `.env.example` para `.env.local` e preencha URL, chave pública e service role. Nunca publique a chave service role nem use prefixo NEXT_PUBLIC nela.
4. Configure ADMIN_EMAIL, ADMIN_PASSWORD (mínimo 12 caracteres), ADMIN_NAME e ADMIN_PHONE no arquivo local e execute `npm run create-admin`. O cadastro é protegido por um trigger: somente acessos provisionados pela API administrativa são aceitos. O telefone deve incluir país e DDD.
5. Execute `npm run seed` para importar as tabelas oficiais. Alternativamente, o primeiro administrador pode usar o botão de importação da interface.
6. Entre no aplicativo. Em Ajustes, crie um usuário vendedor com senha de no mínimo 12 caracteres. Compartilhe os acessos de avaliação em campo privado, nunca no repositório.
7. Valide que o vendedor só enxerga as próprias negociações, não altera o catálogo e não acessa a gestão de usuários. Teste a proposta em aba anônima.

As cotações são calculadas no servidor, não aceitam preços enviados pelo navegador e são gravadas em uma transação com a negociação. Um trigger proíbe alterar o snapshot. Políticas RLS isolam vendedores; administradores editam a operação. Propostas públicas são acessadas somente por token aleatório e não expõem listagem de dados.

## Publicar na Vercel Hobby

Importe este repositório na Vercel, mantenha o preset Next.js e Node.js 22 e configure:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
```

Faça o deploy após configurar as variáveis. As variáveis NEXT_PUBLIC são incorporadas durante a compilação; quando mudarem, faça um novo deploy. Não é necessário serviço pago ou domínio próprio. Confirme o login em aba anônima, emita uma cotação, abra o link público e confira o acesso de ambos os perfis antes de enviar o desafio.

## Verificações

```sh
npm test
npm run build
npm run typecheck
npm run format:check
npx playwright install chromium
npm run test:e2e
npm audit
```

O teste do motor compara todos os campos esperados de P01–P10, incluindo serviços, adicionais, adesão, participação, faixas, vigência e seleção. Outros casos verificam entrada inválida, arredondamento de meio centavo, conflito configurado e adesão zero. Um teste PostgreSQL com PGlite executa a migração e confere RLS, isolamento por vendedor, bloqueio de escalada de perfil, permissões, transação e imutabilidade. O teste de navegador percorre cotação, cupom, prévia, temas, persistência, viewport de 390px, páginas públicas e bloqueio da API sem autenticação. Consulte [a auditoria final](docs/final-audit.md) para distinguir os testes locais das verificações concluídas no ambiente publicado.

## Usar

Entre → Nova negociação → Cliente → Veículo → Compare e escolha → Emitir → Compartilhe o link → Atualize o funil.

- [Manual ilustrado](MANUAL.md), também disponível em `/manual`.
- [Arquitetura e limitações](docs/architecture.md).
- `/design-system`: amostras de componentes e índice pesquisável de todas as classes do pacote Puppertino.
- `docs/playbook.md`: regras oficiais do desafio.
- `data/dados.json`: tabelas oficiais e casos de conferência, importados sem inventar preços.

## Decisões

Dinheiro em centavos inteiros e arredondamento via BigInt. Tabela vigente pela data da cotação. Versão exata vence família; maior prefixo vence menor; desempate pela categoria. O catálogo fica em JSONB para preservar o formato oficial; o editor administrativo trabalha por seção, em JSON validado. O banco armazena as listas completas de veículos. O layout usa fontes do sistema, Phosphor e o CSS completo do Puppertino. As classes disponíveis ficam documentadas; variantes incompatíveis não são aplicadas simultaneamente.

A consulta FIPE é opcional e mantém o preenchimento manual se houver limite ou falha na API. O laboratório é explicitamente identificado e não contém vendas, clientes ou indicadores fictícios. Tema e menu só são persistidos após consentimento opcional.

Limitações: editor administrativo em JSON; auditoria limitada às operações da aplicação; funil começa após emissão da cotação; histórico limitado aos 300 registros recentes; edição de perfis existentes pelo painel Supabase; sem recuperação de senha no app, assinatura eletrônica, anonimização automática de snapshots ou envio automático de mensagens. Veja os detalhes na arquitetura e em `docs/privacy.md`.

## Referências e licença

- [Puppertino](https://puppertino.com/docs/) · [repositório MIT](https://github.com/codedgar/Puppertino).
- [Supabase Auth SSR](https://supabase.com/docs/guides/auth/server-side/nextjs).
- [FIPE API v2](https://deividfortuna.github.io/fipe/v2/).

Desenvolvido por Raphael com assistência do Codex. Os commits registram a coautoria da IA.

O código de autoria deste projeto está licenciado sob a MIT, conforme LICENSE. Dependências, dados do desafio e demais materiais de terceiros conservam seus próprios direitos e condições.

## Manual interativo com Rapha

Em `/manual`, o botão **Iniciar tutorial** apresenta o Rapha e permite iniciar ou recusar o guia. O Driver.js 1.14 é importado sob demanda apenas nesta página. Não há CDN, chatbot, serviços externos ou telemetria.

- `src/components/tutorial/tutorial-guide.tsx`: instância única, ciclo de vida, diálogos, foco e navegação.
- `tutorial-avatar.tsx`: PNGs originais de `public/avatars`, com otimização do Next Image e proporções preservadas.
- `tutorial-steps.ts`: onze etapas que apontam para atributos estáveis `data-tour` no manual existente. Elementos ausentes são filtrados antes de iniciar.
- `tutorial.css`: cores do sistema, estilos Puppertino, responsividade e redução de movimento. Durante as etapas, o avatar integra o próprio balão para evitar sobreposição com o texto destacado.

Estados: `idle` (pensando), `welcome` (apresentação), `guiding` (apontando) e `completed` (joinha). Cancelar volta a `idle`, sem mostrar conclusão. Escape encerra, setas navegam e o foco retorna ao início. Ao desmontar, a instância é destruída.

**Privacidade:** progresso e conclusão ficam somente em memória, mesmo com consentimento; não há gravação de preferências do assistente, cookies, localStorage ou sessionStorage. Aceitar ou rejeitar os opcionais existentes não altera o funcionamento. Ao recarregar a página, o guia volta ao estado inicial.

Para acrescentar uma etapa, identifique um trecho real do manual com `data-tour="manual-nome"` e acrescente título e descrição em `tutorial-steps.ts`. Evite conteúdo dinâmico ou HTML fornecido por usuários.

Validação da versão 1.6.0: 36 testes do motor, banco e privacidade (incluindo P01–P10), quatro cenários Playwright específicos do tutorial, suíte E2E existente, tipagem e build de produção. Os cenários cobrem cancelamento, teclado/foco, conclusão, reinício, claro/escuro, desktop/mobile e ausência de persistência, inclusive com consentimento autorizado.

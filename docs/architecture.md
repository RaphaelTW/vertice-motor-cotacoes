# Arquitetura e decisões

> A evolução de privacidade e segurança nesta branch está descrita em `docs/privacy.md`, `docs/security.md` e na migration `supabase/migrations/003_privacy_security.sql`. O consentimento opcional não é base genérica para o tratamento dos dados comerciais.

Next.js App Router, TypeScript, React, Puppertino 2.0, Phosphor e Supabase. Importamos o pacote completo do Puppertino; `/design-system` contém o índice de todas as classes do CSS instalado. As variantes mutuamente exclusivas não são aplicadas simultaneamente ao fluxo de vendas. CSS complementar compõe a marca, os cartões e os pontos de quebra. Fontes do sistema, sem distribuir fontes proprietárias da Apple.

O motor em `src/lib/engine.ts` é uma função pura que recebe a entrada e o catálogo. Dinheiro permanece em centavos inteiros. Divisões financeiras usam BigInt com arredondamento de meio centavo para cima. A categoria é resolvida na lista da tabela vigente: versão exata, maior prefixo de família e desempate. Nenhum preço esperado dos testes é usado como resposta do motor.

O laboratório usa as tabelas públicas oficiais e mantém os dados digitados somente em memória. O espaço comercial consulta o catálogo do banco, recalcula no servidor e grava um snapshot. A API não aceita preços calculados pelo navegador. A função transacional cria a cotação e sua negociação juntas. `request_id` evita duplicação em tentativas repetidas. Uma trigger impede alterações em snapshots. `deals` guarda a etapa separadamente.

Autenticação real com Supabase Auth e cookies via `@supabase/ssr`. O proxy renova sessões; autorização efetiva permanece nas rotas e políticas RLS. Vendedores veem apenas as próprias negociações e cotações; administradores veem a operação. Somente o servidor com chave de serviço grava snapshots e provisiona usuários. O perfil nasce como vendedor, inclusive quando metadados de cadastro solicitam outro papel. Cadastro público deve ser desabilitado no Supabase.

Propostas públicas usam UUID aleatório como capacidade de leitura. Não há listagem pública nem acesso anônimo direto às tabelas. A rota busca apenas a proposta daquele token, marca a resposta como `no-store` e `noindex` e evita enviar o token como Referer. Trate o link como informação compartilhável com o cliente.

Para simplificar a implantação do desafio, o catálogo oficial fica em um registro JSONB validado pelo editor administrativo. Isso preserva o formato fornecido e importa também as listas completas de veículos. A edição é por seção em JSON; uma evolução natural é normalizar entidades e oferecer formulários individuais, histórico de revisões e controle de concorrência otimista. Na versão atual, alterações concorrentes do catálogo podem sobrescrever a revisão anterior.

Consulta FIPE opcional, com timeout e preenchimento manual preservado. A FIPE retorna valores atuais; para reproduzir uma data histórica, informe o valor correto manualmente. Tema automático/claro/escuro com persistência opcional após consentimento e sincronização entre abas; dados pessoais do laboratório não são gravados em localStorage. Sem service worker para evitar cache indevido de propostas.

Limitações: não há envio automático de mensagens, aceite eletrônico de proposta ou recuperação de senha no aplicativo. A auditoria registra mudanças feitas pela aplicação, mas não ações externas ao Supabase. O funil começa na etapa Cotação depois da emissão; não grava leads incompletos. O histórico carrega as 300 cotações mais recentes. A administração de usuários permite criar e listar; alterações de perfil existentes podem ser feitas no painel Supabase. A proposta permite impressão/PDF pelo navegador. Pedidos de exclusão e anonimização são recebidos e tratados, sem apagar automaticamente snapshots imutáveis.

Validação local de banco: a migração é executada em PostgreSQL via PGlite, com papéis e auth.uid de teste. Isso comprova a sintaxe, a criação transacional de cotação/negociação, o isolamento RLS, a impossibilidade de autoelevar o perfil e o bloqueio de alterações no snapshot. Não substitui o teste do serviço Supabase hospedado.

Ambiente publicado validado: login de ambos os perfis, cálculo no servidor, gravação de snapshot, proposta pública no celular com WhatsApp e bloqueio de alterações do catálogo pelo vendedor. O cadastro de novos usuários exige app_metadata de provisionamento, definido somente pela API administrativa.

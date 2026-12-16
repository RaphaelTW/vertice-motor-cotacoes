# Segurança implementada e operação

## Controles técnicos

- `src/proxy.ts` gera nonce por requisição e uma CSP para páginas dinâmicas. Scripts aceitam origem própria e nonce; conexão externa limita-se ao Supabase e à API FIPE. `next.config.ts` adiciona `nosniff`, proteção contra frames, política de permissões, referrer e HSTS em produção.
- A chave service role fica apenas no servidor. Login e mutações sensíveis validam a origem. APIs validam payloads com Zod ou validação específica do catálogo.
- `consume_rate_limit` usa PostgreSQL para limitação atômica entre instâncias serverless. As chaves são HMAC SHA-256 de ação, IP e identidade, usando segredo exclusivo do servidor; IP e e-mail não são salvos em texto na tabela. O proxy de produção deve fornecer cabeçalho de IP confiável. A função falha de modo restritivo se o banco ou a migration não estiver disponível.
- RLS separa vendedores e administradores. `quotes` não aceita inserção direta; `create_quote` é executável apenas pela service role. O trigger impede alterações ou exclusão de snapshots. A migration 003 torna `request_id` idempotente inclusive sob concorrência e retorna o resultado original.
- Alteração do catálogo exige revisão crescente. A API compara a revisão anterior e retorna 409 quando outra edição venceu. O trigger impede pular revisão. Listas de veículos e categorias permanecem de leitura no editor.
- Propostas públicas usam UUID aleatório, validação de formato e busca por token exato. A validade de sete dias é verificada no servidor; após expirar, nenhuma informação do cliente é renderizada. Em proposta válida, nome é reduzido ao primeiro nome, placa é mascarada e e-mail/celular do cliente não são exibidos. Cabeçalhos evitam cache público, indexação e vazamento do token por Referer.
- `audit_events` registra ator, operação, entidade, identificador e horário para mudanças em catálogo, perfis, negociações e pedidos de privacidade. A API de usuários registra criação. O registro não contém senha, token ou snapshot. Apenas administrador lê; usuários comuns não editam a tabela.

## Implantação sem apagar produção

1. Executar `supabase/migrations/003_privacy_security.sql` **após** as migrations 001 e 002, no SQL Editor do projeto correspondente. Faça backup e confira o ambiente antes de executar.
2. Confirmar `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` no ambiente da Vercel. A chave de serviço nunca deve ter prefixo `NEXT_PUBLIC_`.
3. Publicar a branch somente após a migration; o novo login depende da função `consume_rate_limit`.
4. Validar login, ambos os perfis, cotação, pedido de privacidade, edição de catálogo e proposta pública em aba anônima. Conferir headers de CSP e cache no domínio final.
5. Programar limpeza operacional de buckets expirados, por exemplo `delete from public.rate_limit_buckets where expires_at < now() - interval '1 day';`, via tarefa controlada. A tabela não contém IP em texto, mas cresce sem essa manutenção.

## Limites e decisões pendentes

- O IP de origem depende da configuração do proxy de hospedagem; revisar o cabeçalho confiável no ambiente final.
- Alterações feitas diretamente no painel Supabase Auth não passam pela API de criação e podem não ter ator na auditoria da aplicação.
- Não há fluxo automatizado de anonimização ou descarte de snapshots imutáveis. Definir procedimento jurídico/operacional, retenção e backups antes de uso comercial.
- Não há WAF externo nem solução de detecção de fraude. O rate limit é por ação/IP/identidade e complementa os limites do provedor de autenticação.
- A CSP deve ser verificada após cada upgrade de Next.js, Puppertino ou integração externa para evitar permissões amplas.

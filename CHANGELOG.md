# Changelog

## Não publicado — privacidade e segurança

- Consentimento granular e versionado para tema e menu, com rejeição sem persistência e revogação.
- Central de privacidade, pedidos no Supabase e documentos `/privacidade`, `/cookies` e `/termos`.
- CSP com nonce, cabeçalhos de segurança, login e operações sensíveis com rate limit no PostgreSQL.
- Propostas expiradas bloqueadas no servidor e exposição reduzida de dados do cliente.
- Auditoria de mudanças, revisão concorrente do catálogo e emissão idempotente.
- Migration incremental `003_privacy_security.sql` e testes de consentimento, banco e validade.

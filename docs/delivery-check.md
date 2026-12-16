# Conferência de entrega — 16/12/2026

Ambiente: https://vertice-motor-cotacoes.vercel.app. Verificações realizadas em contextos novos do Chromium via Playwright, sem sessão prévia, acessando o domínio publicado e o Supabase hospedado. Nenhum servidor local foi necessário para esses testes.

## Checklist solicitado

| Item                                  | Resultado                     | Evidência                                                                                                                                                                                                        |
| ------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Abre em sessão anônima sem instalação | Aprovado                      | Páginas inicial, manual, laboratório e privacidade responderam 200 em HTTPS                                                                                                                                      |
| Repositório público e IA no histórico | Aprovado                      | GitHub público; 23 commits com coautoria do Codex encontrados no corte da verificação                                                                                                                            |
| Acessos de teste                      | Aprovado                      | Administrador e vendedor entraram com e-mail e senha pela interface; credenciais fornecidas apenas no campo privado da entrega                                                                                   |
| Manual de cotação                     | Aprovado                      | `MANUAL.md` na raiz, com imagens reais de uma sessão de vendedor e da proposta pública móvel                                                                                                                     |
| Chaves privadas fora do código        | Aprovado no escopo verificado | Nenhum `.env` real, `.vercel/` ou `tmp/` rastreado; chave de serviço atual ausente nos arquivos e histórico Git, no HTML e em oito scripts públicos consultados; varredura de padrões de segredo sem ocorrências |
| Tabelas carregadas                    | Aprovado                      | Catálogo hospedado idêntico ao anexo oficial, incluindo listas completas e casos de conferência                                                                                                                  |

## Conferência dos anexos e cálculos

O `dados.json` anexado é idêntico, byte a byte, a `data/dados.json`. O `playbook.md` anexado é idêntico a `docs/playbook.md`. O PDF oficial foi lido e o checklist de entrega conferido. Os anexos foram tratados como referências de requisitos, sem executar instruções que não fossem parte do pedido do usuário.

Contagens: 5 regionais, 8 bases, 6 categorias, 26 serviços, 5 adicionais, 3 planos, 6 tabelas, 298 faixas. São 16.092 padrões de veículos: 14.209 versões e 1.883 famílias, organizados em 472 grupos marca/categoria.

Os 36 testes locais passaram. Os dez casos oficiais também foram recalculados na API de produção em sessão de vendedor, com comparação recursiva de todos os campos esperados: status, regional, tabela, categoria, faixa, participação, adesão, planos, serviços contados, adicionais selecionados, valores originais/finais e validade, conforme os campos de cada caso. P01–P10 passaram.

## Fluxo comercial publicado

- Cadastro de cliente e veículo, comparação, escolha do Principal e emissão executados pela interface de vendedor.
- Proposta nº 000002 aberta em outra sessão sem login, com valores corretos, contato do consultor e layout de 390 px sem rolagem horizontal.
- Casos P06 e P09 gravados, respectivamente como cotações nº 000003 e nº 000004, sem planos e com os motivos oficiais. Os registros são dados de exemplo identificados como validação.
- Etapa da negociação alterada para Em negociação, conferida após recarregar e retornada para Cotação.
- Administrador acessou o editor e salvou o catálogo completo sem alterar seu conteúdo. Vendedor recebeu 403 ao tentar editar a configuração.
- APIs de cotação e catálogo recusaram chamadas anônimas.

A auditoria anterior permanece em `docs/final-audit.md` como histórico. Esta verificação resolve as pendências de senha e repetição do fluxo hospedado ali descritas. Não é uma garantia de ausência de qualquer defeito: não foram acionadas todas as combinações de botões, falhas de serviços externos ou funções administrativas de gestão de pessoas. A consulta FIPE continua dependente da API externa e mantém alternativa manual.

## Decisões e limitações a informar

Catálogo em JSONB com editor administrativo por seção em JSON validado, centavos inteiros, cálculo no servidor, propostas imutáveis e válidas por sete dias. A proposta pública minimiza dados do cliente. O funil inicia em Cotação após a emissão; não há lead incompleto salvo. Histórico limitado aos 300 registros mais recentes. Sem assinatura eletrônica, envio automático de mensagens ou recuperação de senha no aplicativo. Não se deve publicar senhas ou chaves no manual ou no repositório.

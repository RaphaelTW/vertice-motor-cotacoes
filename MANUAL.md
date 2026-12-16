# Manual de cotação — Vértice

[Abrir o aplicativo](https://vertice-motor-cotacoes.vercel.app) · [Repositório](https://github.com/RaphaelTW/vertice-motor-cotacoes)

## 1. Entrar no sistema

Abra o aplicativo em qualquer navegador, inclusive em janela anônima. Não precisa instalar nada. Informe o e-mail e a senha de teste enviados no campo privado **Acessos** da entrega.

- **Vendedor:** cadastra, calcula, emite e acompanha suas negociações.
- **Administrador:** também acessa a configuração da operação e os usuários.

O aviso de privacidade permite aceitar, rejeitar ou personalizar preferências opcionais. Rejeitar não impede o login nem as cotações. As senhas e chaves privadas não fazem parte deste manual público.

![Visão geral após entrar com um acesso de vendedor](public/manual/entrega-inicio.png)

## 2. Cadastrar cliente e veículo

1. Clique em **Nova negociação**.
2. Informe **nome completo, celular com DDD, e-mail e base comercial**.
3. Clique em **Continuar para o veículo**.
4. Informe **tipo, placa, marca, modelo/versão FIPE, ano do modelo, valor FIPE, estado de circulação e data da cotação**.
5. Clique em **Encontrar proteção**.

A busca na FIPE é opcional e traz o preço atual. Se ela estiver indisponível ou você estiver conferindo uma cotação histórica, preencha os dados manualmente. A data da cotação determina a tabela vigente. O estado informado determina a regional, que precisa ser atendida pela base escolhida.

### Exemplo para conferir os valores

Use a base **Ligados Internos**, circulação em **SP**, tipo **carro**, marca **Hyundai**, modelo **Creta Attitude 1.6 16V Flex Aut.**, ano **2018**, FIPE **R$ 77.829,00** e data **14/12/2026**. Para o cliente, use dados de exemplo e uma placa válida no formato `ABC1D23`.

O resultado oficial do caso P01 é:

| Item                   |                    Valor |
| ---------------------- | -----------------------: |
| Essencial              |            R$ 275,05/mês |
| Principal              |            R$ 329,05/mês |
| Adesão de tabela       |                R$ 249,99 |
| Participação em evento | R$ 5.448,03 — 7% da FIPE |

## 3. Comparar e personalizar os planos

Confira os planos disponíveis, suas mensalidades, serviços e participação. Abra a lista de serviços de cada plano para consultar a cobertura completa.

- Clique em **Escolher este plano** no plano desejado.
- Marque os adicionais oferecidos naquele plano. Eles somam à mensalidade final.
- Se necessário, selecione um cupom de **5%, 10% ou 15%**. Ele incide sobre a mensalidade com adicionais, sem reduzir adesão ou participação.
- A **adesão combinada** pode ser alterada por plano, inclusive para zero. Ao terminar a edição, saia do campo para recalcular.

A mensalidade de tabela não pode ser digitada livremente: o sistema calcula os valores no servidor em centavos inteiros.

![Comparação real de planos na sessão de vendedor](public/manual/entrega-planos.png)

## 4. Emitir e enviar a proposta

1. Confira o plano selecionado e, se desejar, clique em **Visualizar proposta**.
2. Clique em **Emitir e gerar link**.
3. A cotação recebe um número e é salva com os valores, serviços e condições daquele momento.
4. Use **Abrir proposta** ou **Copiar link** e compartilhe o endereço com o cliente.

A proposta abre sem login, inclusive no celular. Exibe veículo, planos, serviços, valores, participação, validade e contato do consultor por WhatsApp. O nome e a placa do cliente são minimizados na página pública para preservar seus dados. Use **Imprimir / PDF** para imprimir ou salvar como PDF pelo navegador.

O link permite consultar a proposta até **a data da cotação + sete dias**. Uma tabela alterada posteriormente não muda uma cotação emitida. Para outras condições ou após o vencimento, faça uma nova cotação.

![Proposta emitida aberta sem login no celular](public/manual/entrega-proposta-mobile.png)

## 5. Veículos fora da tabela

O sistema informa o motivo quando não pode oferecer planos: modelo sem cobertura, ano não atendido, categoria sem faixa ou FIPE acima do teto. Também é possível gravar essa cotação para preservar o motivo no histórico e no funil. Não é aplicado um preço artificial pelo teto.

Os casos oficiais **P06** (acima do teto) e **P09** (sem cobertura) foram conferidos e gravados no ambiente publicado durante a validação da entrega.

## 6. Acompanhar a negociação

Abra **Negociações** e use o seletor de etapa do cartão para mover entre **Novo lead, Cotação, Em negociação, Venda e Perdida**. Ao selecionar **Perdida**, informe o motivo. A emissão já cria a negociação em **Cotação**; não há salvamento de lead incompleto antes desse ponto.

Em **Cotações**, busque por cliente, veículo ou número para abrir uma proposta existente. O histórico carrega os 300 registros mais recentes.

## 7. Ajustes e administração

O botão de sol/lua troca o tema imediatamente. Em **Ajustes → Aparência**, também é possível escolher Claro, Escuro ou Automático. A persistência das preferências depende da autorização no aviso de privacidade. O menu hambúrguer recolhe a lateral; **Sair da conta** encerra a sessão.

Administradores encontram em **Ajustes** o editor por seção de **regionais, bases, serviços, adicionais, planos e tabelas**. A edição é em JSON, com validação; dinheiro deve ser informado em centavos inteiros. Use **Salvar configuração** para gravar. Edições concorrentes são recusadas para evitar sobrescrever a revisão de outra pessoa. A lista de veículos permanece importada.

Em **Usuários da equipe**, o administrador pode criar e listar os acessos. Alterações de perfis existentes são feitas no painel Supabase. A tela de privacidade permite consultar preferências e registrar solicitações sobre dados pessoais.

## Conferência realizada em 16/12/2026

- Arquivos `dados.json` e `playbook.md` do projeto idênticos aos anexos fornecidos.
- Catálogo hospedado idêntico ao JSON oficial: 5 regionais, 8 bases, 6 categorias, 26 serviços, 5 adicionais, 3 planos, 6 tabelas e 298 faixas.
- 36 testes locais aprovados e P01–P10 recalculados pela API publicada, comparando os campos esperados.
- Login por senha dos dois perfis em sessões novas; emissão pela interface e proposta pública móvel verificadas.
- Configuração administrativa salva sem alterar os dados oficiais; edição recusada para vendedor.
- Funil verificado após recarregar a página; P06 e P09 gravados com seus motivos.

As capturas deste manual usam contas de teste e dados de exemplo. Os registros de conferência estão identificados no sistema. Não há envio automático de mensagens, assinatura eletrônica ou recuperação de senha dentro do aplicativo. A manutenção de preços é por JSON, e o envio ao cliente é feito compartilhando o link gerado.

import { LegalLayout } from "../../components/legal-layout";

export const metadata = { title: "Termos de Uso | Vértice" };

export default function Terms() {
  return (
    <LegalLayout title="Termos de Uso">
      <p>
        O Vértice é um projeto de avaliação técnica. A disponibilização
        comercial depende de definição do controlador, validação jurídica,
        regras contratuais e canais de suporte.
      </p>
      <h2>Acesso à equipe</h2>
      <p>
        O administrador cria contas da equipe. Cada usuário deve proteger suas
        credenciais e acessar somente os dados permitidos ao seu papel. O
        vendedor consulta suas próprias negociações; o administrador pode gerir
        a operação.
      </p>
      <h2>Cotações e propostas</h2>
      <p>
        O cálculo usa a tabela vigente na data indicada e os dados informados
        pelo usuário. Consulte os valores e condições antes de emitir. A
        proposta tem validade de sete dias após a data da cotação. A emissão não
        constitui aceite eletrônico, contratação automática ou garantia de
        cobertura.
      </p>
      <h2>Links públicos</h2>
      <p>
        Quem possui o link de uma proposta válida pode abri-la sem login.
        Compartilhe-o somente com o destinatário. Não publique links em canais
        abertos.
      </p>
      <h2>Serviços de terceiros e privacidade</h2>
      <p>
        A consulta FIPE é opcional e pode estar indisponível; o preenchimento
        manual continua disponível. O WhatsApp é aberto apenas por escolha do
        usuário. Consulte a <a href="/privacidade">Política de Privacidade</a> e
        a <a href="/cookies">Política de Cookies</a>.
      </p>
      <h2>Pontos pendentes para operação real</h2>
      <p>
        Identificação do prestador, condições comerciais, suporte,
        responsabilidade contratual e procedimento de reclamação precisam ser
        definidos antes de uso comercial. Estes termos não substituem contrato
        ou revisão jurídica.
      </p>
    </LegalLayout>
  );
}

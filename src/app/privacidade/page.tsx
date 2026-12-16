import { LegalLayout } from "../../components/legal-layout";

export const metadata = { title: "Política de Privacidade | Vértice" };

export default function Privacy() {
  return (
    <LegalLayout title="Política de Privacidade">
      <p>
        O Vértice é um projeto de avaliação técnica para cotações de proteção
        veicular. Esta página descreve o funcionamento atual do aplicativo;
        antes de qualquer operação comercial, o controlador deverá
        identificar-se, indicar seu canal de atendimento e validar este
        documento juridicamente.
      </p>
      <h2>Dados e finalidades</h2>
      <ul>
        <li>
          Conta da equipe: nome, e-mail, telefone, papel e dados de sessão para
          autenticação e controle de acesso.
        </li>
        <li>
          Cotação: nome, e-mail e celular do cliente, placa e características do
          veículo, valor FIPE, plano e valores para calcular, emitir e
          acompanhar a proposta.
        </li>
        <li>
          Solicitações de privacidade: tipo, descrição, vínculo com a conta e
          histórico do tratamento para responder ao pedido.
        </li>
        <li>
          Preferências opcionais: tema e estado do menu, somente quando
          autorizados.
        </li>
      </ul>
      <h2>Bases legais</h2>
      <p>
        A cotação solicitada pelo titular pode envolver procedimentos
        preliminares relacionados a contrato (art. 7º, V, da LGPD). A segurança
        e gestão da equipe podem demandar legítimo interesse, sujeito à
        avaliação de necessidade e balanceamento pelo controlador. Preferências
        opcionais são armazenadas com consentimento específico e revogável.
        Obrigações legais e exercício regular de direitos podem justificar a
        retenção de certos registros. A base concreta de cada operação deve ser
        confirmada pelo controlador antes do uso comercial; aceitar cookies não
        autoriza outros tratamentos de dados.
      </p>
      <h2>Compartilhamento e terceiros</h2>
      <p>
        O Supabase hospeda autenticação e banco de dados; a Vercel pode hospedar
        a aplicação. A consulta opcional à API FIPE Parallelum envia os
        parâmetros de veículo necessários para obter preço atual. O botão de
        WhatsApp abre serviço externo apenas quando acionado. O controlador deve
        revisar contratos, localização dos dados e eventuais transferências
        internacionais.
      </p>
      <h2>Propostas públicas</h2>
      <p>
        Uma proposta válida pode ser aberta sem login por quem recebe seu link
        aleatório. Compartilhe-o apenas com o destinatário. A página não é
        destinada à indexação ou a cache público. O acesso público expira sete
        dias após a data da cotação; registros internos podem permanecer para
        fins comerciais ou obrigações aplicáveis, sujeitos à avaliação do
        controlador.
      </p>
      <h2>Armazenamento, segurança e retenção</h2>
      <p>
        O banco aplica controle de acesso por perfil, políticas RLS, cotação
        imutável e trilha de auditoria. Cookies de autenticação são necessários
        para a sessão. Preferências opcionais seguem a{" "}
        <a href="/cookies">Política de Cookies</a>. Prazos de retenção, rotina
        de descarte, política de backup e responsáveis ainda precisam de
        definição operacional e jurídica antes do uso real.
      </p>
      <h2>Direitos dos titulares</h2>
      <p>
        A LGPD prevê, conforme o caso, confirmação do tratamento, acesso,
        correção, anonimização, bloqueio ou eliminação, informações sobre
        compartilhamento e revogação do consentimento. Usuários autenticados
        podem abrir e acompanhar pedidos em Ajustes → Privacidade e proteção de
        dados. Pedidos relativos a clientes sem conta exigem um canal externo e
        verificação de identidade, ainda a definir pelo controlador. A exclusão
        depende de análise de obrigações de retenção e integridade dos
        registros; o pedido não apaga automaticamente cotações.
      </p>
      <h2>Controlador e atendimento</h2>
      <p>
        <strong>Pendente para uso comercial:</strong> razão social,
        identificação do controlador, contato de privacidade e, se aplicável,
        informações do encarregado. Este projeto de avaliação não fornece esses
        dados e não apresenta um canal institucional fictício.
      </p>
    </LegalLayout>
  );
}

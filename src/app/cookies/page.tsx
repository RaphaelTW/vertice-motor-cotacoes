import { LegalLayout } from "../../components/legal-layout";

export const metadata = { title: "Política de Cookies | Vértice" };

export default function Cookies() {
  return (
    <LegalLayout title="Política de Cookies e preferências">
      <p>
        Os cookies de autenticação do Supabase mantêm a sessão e protegem o
        acesso. São necessários para o espaço comercial, mesmo quando
        preferências opcionais são rejeitadas.
      </p>
      <h2>Preferências opcionais</h2>
      <ul>
        <li>
          <code>vertice.appearance</code>: tema automático, claro ou escuro.
        </li>
        <li>
          <code>vertice.sidebar-closed</code>: posição aberta ou fechada do
          menu.
        </li>
        <li>
          <code>vertice.consent</code>: categorias aceitas e versão desta
          política; gravado somente quando ao menos uma preferência é
          autorizada.
        </li>
      </ul>
      <p>
        Sem autorização, o Vértice não lê nem grava essas preferências. Rejeitar
        remove chaves opcionais anteriores, não registra a rejeição e não impede
        login ou cotação. É possível usar o tema temporariamente até a página
        ser fechada ou recarregada.
      </p>
      <h2>Escolha e revogação</h2>
      <p>
        O aviso permite aceitar todos, rejeitar opcionais ou escolher
        separadamente aparência e menu. Em Ajustes → Privacidade e proteção de
        dados, é possível rever, alterar ou revogar a autorização e limpar as
        preferências. Ao mudar a versão da política, a autorização antiga deixa
        de valer.
      </p>
      <h2>Serviços externos</h2>
      <p>
        Não há cookies opcionais de publicidade ou telemetria implementados. A
        API FIPE e o WhatsApp são acessados somente por ações explícitas; o
        controlador deverá revisar suas próprias políticas antes de uso
        comercial.
      </p>
    </LegalLayout>
  );
}

import { Brand } from "../../components/ui";
export const metadata = { title: "Privacidade e armazenamento | Vértice" };
export default function Privacy() {
  return (
    <main className="manual-page">
      <Brand />
      <h1>Privacidade e armazenamento</h1>
      <h2>Cookies de autenticação</h2>
      <p>
        O Supabase utiliza cookies para manter a sessão de quem entra na conta.
        Eles permitem acessar as negociações e funcionalidades protegidas.
      </p>
      <h2>Preferências neste navegador</h2>
      <p>
        O armazenamento local lembra a aparência escolhida, o estado do menu
        lateral e a confirmação do aviso de armazenamento. Essas preferências
        não são usadas para publicidade ou análise de navegação.
      </p>
      <h2>Dados das negociações</h2>
      <p>
        Os dados cadastrados são armazenados no banco do projeto.
        Administradores acessam a operação e vendedores acessam suas próprias
        negociações. Quem recebe um link público de proposta pode consultar os
        dados exibidos nessa proposta; compartilhe-o somente com as pessoas
        envolvidas.
      </p>
      <h2>Como limpar</h2>
      <p>
        Você pode apagar cookies e dados do site nas configurações do navegador.
        Isso encerra a sessão e remove as preferências salvas.
      </p>
      <a href="/" className="text-link">
        Voltar ao Vértice
      </a>
    </main>
  );
}

import { TutorialGuide } from "../../components/tutorial/tutorial-guide";
import { Brand } from "../../components/ui";
export const metadata = { title: "Manual de uso | Vértice" };
export default function Manual() {
  return (
    <main className="manual-page">
      <Brand />
      <TutorialGuide />
      <span className="eyebrow">GUIA DO SEU ESPAÇO COMERCIAL</span>
      <h1 data-tour="manual-intro">
        Da conversa à proteção.
        <br />
        Um passo de cada vez.
      </h1>
      <p>
        Este guia explica como cotar no Vértice. Você pode explorar o{" "}
        <a href="/laboratorio">laboratório</a> sem login. Para gravar
        negociações e emitir propostas, entre com o acesso da sua equipe.
      </p>
      <h2>1. Entre e comece uma negociação</h2>
      <p data-tour="manual-access">
        Acesse a página inicial e informe o e-mail e a senha fornecidos pelo
        administrador.
      </p>
      <p data-tour="manual-customer">
        Clique em <strong>Nova negociação</strong>, preencha nome, celular com
        DDD, e-mail e escolha a base comercial.
      </p>
      <img
        src="/manual/inicio-claro.png"
        alt="Visão geral do Vértice em tema claro"
      />
      <h2>2. Informe o veículo</h2>
      <p data-tour="manual-vehicle">
        Preencha tipo, placa, marca, versão exata do modelo, ano e valor FIPE.
        Use os nomes da FIPE. Escolha o estado onde o veículo circula e a data
        da cotação. Clique em <strong>Encontrar proteção</strong>.
      </p>
      <p data-tour="manual-fipe">
        O valor FIPE pode ser digitado manualmente. A busca opcional na API FIPE
        preenche marca, modelo, ano e preço atual. Se a API estiver
        indisponível, continue com o preenchimento manual.
      </p>
      <h2>3. Compare e personalize</h2>
      <p data-tour="manual-plans">
        Confira mensalidade, participação e serviços. Escolha um plano, marque
        os adicionais oferecidos, aplique um cupom de 5%, 10% ou 15% e, se
        necessário, combine outra adesão. O desconto afeta somente a mensalidade
        com adicionais.
      </p>
      <img
        src="/manual/planos.png"
        alt="Comparação dos planos e valores oficiais da cotação P01"
      />
      <p data-tour="manual-unavailable">
        O resultado fora da tabela também pode ser gravado. O motivo é
        preservado: modelo sem cobertura, ano não atendido, categoria sem faixa
        ou FIPE acima do teto.
      </p>
      <h2>4. Emita e compartilhe</h2>
      <p data-tour="manual-issue">
        Confira a prévia e clique em <strong>Emitir e gerar link</strong>. A
        cotação recebe número sequencial e é salva com os valores daquele
        momento. Use <strong>Abrir proposta</strong> ou{" "}
        <strong>Copiar link</strong> para compartilhar.
      </p>
      <p data-tour="manual-proposal">
        O link da proposta abre sem login, funciona no celular e permite
        imprimir ou salvar como PDF. A validade é a data da cotação mais sete
        dias. Se as condições mudarem, emita uma nova cotação.
      </p>
      <h2>5. Acompanhe pelo funil</h2>
      <p data-tour="manual-pipeline">
        Em <strong>Negociações</strong>, mova a oportunidade pelo seletor de
        etapa: Novo lead, Cotação, Em negociação, Venda ou Perdida. Ao marcar
        Perdida, informe o motivo. Em <strong>Cotações</strong>, busque o
        cliente, o veículo ou o número para abrir uma proposta antiga.
      </p>
      <h2>6. Escolha a aparência</h2>
      <p data-tour="manual-appearance">
        Abra <strong>Ajustes → Aparência</strong>. Claro e Escuro fixam o tema;
        Automático acompanha o sistema. A escolha é lembrada neste navegador
        somente após aceitar as preferências opcionais. No celular, use a barra
        inferior para navegar.
      </p>
      <img
        src="/manual/inicio-escuro-mobile.png"
        alt="Vértice em tema escuro no celular, com navegação inferior"
      />
      <h2>7. Administradores</h2>
      <p>
        Em Ajustes, a Configuração da operação permite editar regionais, bases,
        serviços, adicionais, planos e tabelas em JSON, com validações de
        referências e centavos inteiros. Cotações antigas permanecem iguais.
      </p>
      <h2 id="instalacao">Instalação e publicação</h2>
      <ol>
        <li>
          Use Node.js 22 e execute <code>npm ci</code>.
        </li>
        <li>
          Crie um projeto gratuito no Supabase e execute, em ordem, as
          migrations <code>001_initial.sql</code>,{" "}
          <code>002_signup_guard.sql</code> e{" "}
          <code>003_privacy_security.sql</code> da pasta{" "}
          <code>supabase/migrations</code> no SQL Editor.
        </li>
        <li>
          Copie <code>.env.example</code> para <code>.env.local</code> e
          preencha URL, chave pública e chave de serviço do projeto. A chave de
          serviço deve ficar somente no servidor.
        </li>
        <li>
          Configure ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME e ADMIN_PHONE no
          arquivo local e execute <code>npm run create-admin</code>. Crie os
          demais acessos em Ajustes. O cadastro público é bloqueado pelo banco.
        </li>
        <li>
          Execute <code>npm run seed</code> para importar as tabelas oficiais.
          Configure nome e WhatsApp dos consultores em <code>profiles</code>.
        </li>
        <li>
          Execute <code>npm run dev</code>. Valide com <code>npm test</code>,{" "}
          <code>npm run typecheck</code> e <code>npm run build</code>.
        </li>
        <li>
          Importe o repositório na Vercel usando o plano Hobby. Configure as
          três variáveis de ambiente e publique.
        </li>
      </ol>
      <p>
        O repositório contém os detalhes técnicos, as verificações executadas e
        as limitações atuais.
      </p>
      <a href="/" className="text-link">
        Voltar ao Vértice →
      </a>
    </main>
  );
}

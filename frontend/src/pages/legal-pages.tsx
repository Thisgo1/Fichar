import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 sm:p-8">
      <div>
        <Link to="/login">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Termos de Uso — Fichar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            O Fichar é uma plataforma online para criação e gerenciamento de fichas de RPG, mesas de
            jogo e acompanhamento de partidas em tempo real.
          </p>
          <section className="space-y-1.5">
            <h2 className="font-semibold text-foreground">1. Conta e responsabilidade</h2>
            <p>
              Você é responsável pela confidencialidade da sua senha e por todas as ações realizadas
              em sua conta. Não compartilhe suas credenciais com terceiros.
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="font-semibold text-foreground">2. Conteúdo do usuário</h2>
            <p>
              As fichas, mapas, anotações e demais conteúdos criados por você permanecem sob sua
              responsabilidade. Não utilize a plataforma para armazenar conteúdo ilícito ou que
              viole direitos de terceiros.
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="font-semibold text-foreground">3. Disponibilidade e alterações</h2>
            <p>
              O serviço pode receber atualizações, melhorias e manutenções periódicas. Você pode
              encerrar sua conta a qualquer momento na página Minha Conta.
            </p>
          </section>
        </CardContent>
      </Card>
    </main>
  )
}

export function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 sm:p-8">
      <div>
        <Link to="/login">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Política de Privacidade — Fichar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            Esta política descreve como os dados pessoais são tratados no Fichar para o funcionamento
            seguro da sua conta e das suas mesas de RPG.
          </p>
          <section className="space-y-1.5">
            <h2 className="font-semibold text-foreground">1. Dados coletados</h2>
            <p>
              Coletamos apenas os dados necessários para autenticação e identificação na plataforma:
              nome de exibição, endereço de e-mail e hash criptográfico da senha (nunca armazenada
              em texto puro), além das fichas e mesas criadas por você.
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="font-semibold text-foreground">2. Uso das informações</h2>
            <p>
              Seu e-mail é utilizado exclusivamente para login, confirmação de cadastro e
              recuperação de senha. Não vendemos nem compartilhamos seus dados pessoais com
              anunciantes.
            </p>
          </section>
          <section className="space-y-1.5">
            <h2 className="font-semibold text-foreground">3. Exclusão e controle</h2>
            <p>
              Você pode atualizar seu nome, alterar sua senha, revogar sessões ativas ou excluir
              permanentemente sua conta e dados associados diretamente na página Minha Conta.
            </p>
          </section>
        </CardContent>
      </Card>
    </main>
  )
}

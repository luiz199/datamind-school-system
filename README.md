# EduPlan Manager

Sistema de gestão de planos de aula para escolas. O professor envia o plano, o coordenador aprova ou pede correção, e a direção acompanha tudo por gráficos.

![Painel do coordenador](docs/coordenador.webp)

## O que faz

- **Professor:** cria e envia planos com arquivo anexo, acompanha a situação de cada um e vê sua pontuação no ranking.
- **Coordenador:** revisa, aprova, recusa ou devolve para correção, e consulta relatórios por mês, matéria e situação.
- **Administrador:** gerencia usuários, vê o registro de atividades e ajusta o sistema.
- Cada plano recebe um número de protocolo, e as mudanças geram notificação.

![Painel do professor](docs/professor.webp)

## Tecnologias

Next.js 14, TypeScript, MongoDB, Tailwind CSS, Recharts e Framer Motion. As senhas são guardadas com bcrypt e cada rota confere o cargo de quem acessa.

## Como rodar

```bash
npm install
```

Crie um arquivo `.env.local` com o endereço do seu banco:

```
MONGODB_URI=
```

```bash
npm run dev
```

Abra http://localhost:3000.

### Criar o administrador

Nenhum usuário vem pronto. Para criar o primeiro administrador, ou trocar a senha dele:

```bash
MONGODB_URI="..." ADMIN_EMAIL="voce@escola.com" ADMIN_SENHA="..." node scripts/criar-admin.mjs
```

<sub>As telas usam dados de exemplo.</sub>

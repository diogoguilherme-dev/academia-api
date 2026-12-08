# Forge Gym — API

API REST desenvolvida em Node.js e Express para o **Forge Gym**, plataforma de gestão de academias em produção. A aplicação gerencia autenticação, usuários, planos, matrículas, ocupação em tempo real e horários especiais com persistência em PostgreSQL via Sequelize.

## 🔗 Demonstração ao Vivo
- **API em Produção:** https://forge-gym-api-wprn.onrender.com
- **Interface Web (Demo):** https://academia-interface.vercel.app
- **E-mail de teste:** `demo@forgegym.com`
- **Senha de teste:** `Demo@1234`

## ✨ Principais Funcionalidades
- **Autenticação e Usuários:** fluxo de login, atualização de dados cadastrais e fallback automático de avatar de perfil.
- **Planos e Matrículas:** CRUD de planos, criação de matrículas com cálculo de vigência (`duration_days`) e validação de datas com `date-fns`, além de upgrade e downgrade de planos.
- **Operação da Academia:** acompanhamento de ocupação em tempo real (`gym_status`), cadastro de horários especiais (`special_hours`) com validação via `Yup` e fornecimento de métricas de crescimento para o dashboard.
- **Gestão em Lote:** suporte a busca de alunos, remoção individual e exclusão em massa de usuários/matrículas.

## 🧱 Stack Tecnológica
- **Runtime & Framework:** Node.js, Express
- **Banco de Dados & ORM:** PostgreSQL, Sequelize
- **Validação & Datas:** Yup, date-fns
- **Qualidade & Infraestrutura:** Biome, Docker

## ⚙️ Como Rodar Localmente

1. **Clone o repositório:**
   ```bash
   git clone [https://github.com/diogoguilherme-dev/academia-api.git](https://github.com/diogoguilherme-dev/academia-api.git)
   cd academia-api
   ```

2. **Instale as dependências:**
   ```bash
   pnpm install
   ```

3. **Configure as variáveis de ambiente:**
   Crie um arquivo `.env` na raiz do projeto a partir do `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. **Suba o banco de dados com Docker:**
   ```bash
   docker compose up -d
   ```

5. **Execute as migrations e inicie o servidor:**
   ```bash
   pnpm dlx sequelize-cli db:migrate
   pnpm dev
   ```

## 📝 Convenções do Projeto
- Padronização de código e lint configurados com **Biome**.
- Histórico de commits seguindo **Conventional Commits** (`feat:`, `fix:`, `chore:`, `docs:`).
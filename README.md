# Projeto: API de Login e Logs de Usuário (Node.js/Express/PostgreSQL)

Este projeto implementa uma arquitetura web com **Autenticação de Usuário (JWT)**, permitindo que usuários façam login e acessem rotas protegidas.

O sistema rastreia ações específicas realizadas pelos usuários (como gerar relatórios) e armazena esses logs individualmente no banco de dados.

O token JWT é armazenado no `localStorage` do Front-end e enviado em cada requisição protegida para autenticar o usuário.

---

## 📦 Estrutura do Projeto

O projeto é dividido em dois diretórios principais:

```
 ├── backend/
 │   ├── src/
 │   │   ├── database/    # Configuração e Inicialização do PostgreSQL
 │   │   ├── middleware/  # Lógica de verificação JWT
 │   │   ├── routes/      # Endpoints de Autenticação e Relatórios
 │   │   └── services/    # Lógica de log e BD
 ├── frontend/
 │   ├── index.html       # Interface de Login e Protegida
 │   └── script.js        # Lógica de autenticação e requisições
 └── .gitignore
 └── README.md
```

---

## 🚀 Como Configurar e Rodar o Projeto

Para executar o projeto, você precisará ter o Node.js/npm e uma instância do PostgreSQL rodando.

### 1. Pré-requisitos

* **Node.js** (v18+)
* **npm** ou **yarn**
* **PostgreSQL** (Rodando localmente ou via Docker)

### 2. Configuração do Backend

**a. Instalação de Dependências:**
```bash
 cd backend
 npm install
```

**b. Variáveis de Ambiente (.env):**
 Crie um arquivo chamado `.env` na raiz do diretório `backend` e configure a conexão com seu PostgreSQL e a chave secreta do JWT.
```
 # Exemplo de .env
 PG_HOST=localhost
 PG_USER=seu_usuario
 PG_PASSWORD=sua_senha
 PG_DATABASE=seu_banco_de_dados_de_login
 PG_PORT=5432
 PORT=3000
 JWT_SECRET=sua_chave_secreta_muito_forte
```

**c. Execução:**
 O script de inicialização (`initDB.ts`) irá criar as tabelas `usuario` e `registro_acao` e inserir um usuário de teste (`teste@teste.com / 123456`).
```bash
 npm start
```
 *O servidor da API estará rodando em `http://localhost:3000`.*

### 3. Configuração do Frontend

**a. Execução:**
 O Front-end é um HTML/JS estático. Basta abrir o arquivo `frontend/index.html` diretamente no seu navegador.
 *Para evitar problemas de CORS, certifique-se de que o servidor da API esteja rodando.*

### 4. Comandos Essenciais do Git (Para Subir o Projeto)

Assumindo que você está no diretório raiz do projeto:

**a. Inicializar e Adicionar:**
```bash
 git init
 git add .
```

**b. Commit:**
```bash
 git commit -m "feat: Projeto inicial de login e logs individuais"
```

**c. Vincular e Enviar (Push):**
 Crie o repositório no GitHub, copie a URL e execute:
```bash
 git remote add origin [URL_DO_SEU_REPOSITORIO]
 git branch -M main
 git push -u origin main
```
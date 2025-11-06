// /backend/src/server.ts

import express, { Request, Response } from 'express';
import 'dotenv/config'; 
import cors from 'cors'; 

// Importa a função que cria as tabelas no DB se elas não existirem
import { inicializarBancoDados } from './database/initDB';

// Importa as rotas
import authRouter from './routes/authRoutes'; 
import reportRouter from './routes/reportRoutes'; 

const app = express();
const PORT = process.env.PORT || 3000;

// Variável de ambiente SECRETA para assinar o JWT
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_insecure'; 

if (JWT_SECRET === 'fallback_secret_insecure') {
    console.warn('ATENÇÃO: JWT_SECRET não definido no .env! Usando fallback (inseguro).');
}

// 1. MIDDLEWARES GLOBAIS (A ORDEM IMPORTA!)

// CORS: Permite a comunicação com o Front-end em outra porta/domínio.
app.use(cors({
    origin: '*', // Permite qualquer origem
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Middleware para processar JSON nas requisições
app.use(express.json()); 


// 2. ROTAS

// Rota de teste simples (não protegida)
app.get('/', (req: Request, res: Response) => {
    res.status(200).send('API está no ar. Use /api/auth/login para começar.');
});

// Conecta as rotas de autenticação (POST /api/auth/login)
app.use('/api/auth', authRouter); 

// Conecta as rotas de relatórios (GET /api/reports/myLogs)
app.use('/api/reports', reportRouter); 


// 3. INICIALIZAÇÃO DO SERVIDOR

const startServer = async () => {
    try {
        // Inicializa o banco de dados (chama a função refatorada)
        await inicializarBancoDados();

        // Inicia o servidor HTTP
        app.listen(PORT, () => {
            console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
        });
    } catch (error) {
        // Se a inicialização do DB falhar, o servidor não deve subir
        console.error('Falha crítica ao iniciar o servidor (erro no DB):', error);
        process.exit(1); 
    }
};

startServer();
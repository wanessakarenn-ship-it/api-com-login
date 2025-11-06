// /backend/src/routes/reportRoutes.ts

import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/authMiddleware'; 
// Assumindo que logAction foi movido e renomeado para 'services/logAction'
import { logAcaoUsuario } from '../services/logAction'; 
import { query } from '../database/db';

const reportRouter = Router();

// -----------------------------------------------------
// Interfaces de Tipagem
// -----------------------------------------------------

// Resultado da consulta do Relatório de Inventário (Relatório A)
interface ResumoInventario {
    // Campos do SQL:
    total_produto: number;
    total_categoria: number;
    valor_estoque_total: string;
}

// Resultado da consulta do Relatório de Logs (Relatório B/Métricas)
interface RegistroAcao {
    tipo_acao: string;
    detalhes: string | null;
    criado_em: string; 
}


// -----------------------------------------------------
// 1. Endpoint: Gerar Relatório de Inventário (Relatório A)
// -----------------------------------------------------

reportRouter.post('/generateA', authMiddleware, async (req: Request, res: Response) => {
    const usuarioId = req.userId!; // Refatorado para Português

    try {
        // 1. RASTREAMENTO: Loga a ação
        await logAcaoUsuario(usuarioId, 'GERAR_RELATORIO_INVENTARIO', 'Relatório de Inventário solicitado.');

        // 2. BUSCA REAL NO BANCO DE DADOS para calcular as métricas
        const inventarioQuery = `
            SELECT 
                COUNT(p.id)::INTEGER AS total_produto,         -- Tabela 'produto'
                COUNT(DISTINCT c.id)::INTEGER AS total_categoria,       -- Tabela 'categoria'
                -- Cálculo do valor total (Preço * Estoque)
                SUM(p.preco * p.estoque)::NUMERIC(10, 2) AS valor_estoque_total
            FROM produto p
            JOIN categoria c ON p.categoria_id = c.id;
        `;
        
        // Uso da nova interface de tipagem
        const resumoRows = await query<ResumoInventario>(inventarioQuery);
        const resumo = resumoRows[0]; 

        // 3. Retornar os dados reais para o Front-end
        return res.json({
            title: "Relatório de Inventário de Produtos",
            user: usuarioId,
            data: resumo, // Contém as métricas refatoradas
            status: "Sucesso"
        });

    } catch (error) {
        console.error('Erro ao gerar Relatório de Inventário (A):', error);
        return res.status(500).json({ error: 'Erro interno ao processar relatório.' });
    }
});


// -----------------------------------------------------
// 2. Endpoint: Visualizar Logs do Usuário (Relatório B / Métricas)
// -----------------------------------------------------

reportRouter.get('/myLogs', authMiddleware, async (req: Request, res: Response) => {
    const usuarioId = req.userId!; // Refatorado para Português

    try {
        // 1. RASTREAMENTO: Loga a ação
        await logAcaoUsuario(usuarioId, 'VISUALIZAR_LOGS', 'Visualizou o próprio histórico de ações.');

        // 2. Consulta real no PostgreSQL para obter as ações do usuário logado
        const logs = await query<RegistroAcao>(
            `SELECT tipo_acao, detalhes, criado_em FROM registro_acao WHERE usuario_id = $1 ORDER BY criado_em DESC`, 
            [usuarioId] // Usa o ID de usuário refatorado
        );

        // 3. Retorna os logs
        return res.json({
            reportTitle: "Seu Histórico de Ações (Métricas)",
            userId: usuarioId,
            totalActions: logs.length,
            actions: logs 
        });

    } catch (error) {
        console.error('Erro ao buscar logs do usuário:', error);
        return res.status(500).json({ error: 'Erro interno ao buscar histórico.' });
    }
});

export default reportRouter;
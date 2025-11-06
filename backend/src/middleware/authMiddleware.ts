// /backend/src/authMiddleware.ts

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_insecure';

declare global {
    namespace Express {
        interface Request {
            userId?: number; 
        }
    }
}

interface TokenPayload {
    id: number;
}


export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ 
            error: 'Acesso negado. Token não fornecido ou formato inválido.' 
        });
    }

    const token = authHeader.split(' ')[1]; 
    
    // Verificação explícita para garantir que 'token' é uma string
    if (!token || typeof token !== 'string') {
        return res.status(401).json({ 
            error: 'Acesso negado. Token inválido (formato ausente).' 
        });
    }

    try {
        // O compilador TS agora aceita 'token' como string.
        const decoded = jwt.verify(token, JWT_SECRET) as unknown as TokenPayload;

        if (!decoded.id) {
            return res.status(401).json({ error: 'Token inválido: ID de usuário ausente.' });
        }

        req.userId = decoded.id; 
        next(); 

    } catch (error) {
        return res.status(401).json({ 
            error: 'Token inválido ou expirado. Faça login novamente.' 
        });
    }
};
// /backend/src/routes/authRoutes.ts

import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { query } from "../database/db";
import { logAcaoUsuario } from "../services/logAction";
import { authMiddleware } from "../middleware/authMiddleware";

const authRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_insecure";

interface Usuario {
  id: number;
  email: string;
  senha: string;
  nome?: string;
}

// -----------------------------------------------------
// 1. Endpoint: Login
// -----------------------------------------------------

authRouter.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body; // Variáveis de requisição (padrão)

  if (!email || !password) {
    return res.status(400).json({ error: "Email e senha são obrigatórios." });
  }

  try {
    const usuarioRows = await query<Usuario>(
      "SELECT id, email, senha, nome FROM usuario WHERE email = $1", // "$1" Referencia a variável [email]
      [email]
    );

    if (usuarioRows.length === 0) {
      return res.status(401).json({ error: "Credenciais inválidas." });
    }

    // O '!' (non-null assertion operator) garante ao TS que o user existe após a verificação
    const usuario: Usuario = usuarioRows[0]!;

    // 2. Simulação de verificação de senha
    if (usuario.senha !== password) { // Aqui a senha é comparada
      return res.status(401).json({ error: "Credenciais inválidas." });
    }

    // Gerar JSON Web Token (JWT)
    const token = jwt.sign({ id: usuario.id }, JWT_SECRET, { expiresIn: "1h" });

    await logAcaoUsuario(
      usuario.id,
      "LOGIN_SUCESSO",
      `Login bem-sucedido via API.`
    );

    // Retornar o token e o ID
    return res.json({
      message: "Login bem-sucedido",
      token: token,
      userId: usuario.id, // Manter userId aqui para o Front-end não quebrar
    });
  } catch (error) {
    console.error("Erro no processo de login:", error);
    return res.status(500).json({ error: "Erro interno do servidor." });
  }
});

// -----------------------------------------------------
// 2. Endpoint: Logout (Rastreável)
// -----------------------------------------------------

authRouter.post(
  "/logout",
  authMiddleware,
  async (req: Request, res: Response) => {
    const usuarioId = req.userId!;

    try {
      await logAcaoUsuario(
        usuarioId,
        "LOGOUT_SUCESSO",
        `Logout rastreado com sucesso.`
      );

      return res.json({
        message: "Logout rastreado com sucesso. Sessão encerrada.",
      });
    } catch (error) {
      console.error("Erro ao rastrear logout:", error);
      return res.status(200).json({
        message: "Logout não rastreado, mas sessão encerrada localmente.",
        logged: false,
      });
    }
  }
);

export default authRouter;

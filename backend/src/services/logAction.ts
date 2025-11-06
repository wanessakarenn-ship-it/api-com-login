// /backend/src/services/logAction.ts

import { query } from "../database/db";

/**
 * Registra uma ação do usuário na tabela registro_acao.
 * @param usuarioId O ID do usuário que realizou a ação.
 * @param tipoAcao Uma string que descreve a ação (ex: 'LOGIN_SUCESSO', 'GERAR_RELATORIO').
 * @param detalhes Detalhes adicionais (opcional).
 */
export async function logAcaoUsuario(
  usuarioId: number,
  tipoAcao: string,
  detalhes: string | null = null
): Promise<void> {
  const text = `
        INSERT INTO registro_acao (usuario_id, tipo_acao, detalhes) -- NOME DA TABELA E COLUNAS REFATORADOS
        VALUES ($1, $2, $3);
    `;
  const params = [usuarioId, tipoAcao, detalhes];

  try {
    await query(text, params);
  } catch (error) {
    console.error(
      `Erro ao logar ação ${tipoAcao} para o usuário ${usuarioId}:`,
      error
    );
  }
}

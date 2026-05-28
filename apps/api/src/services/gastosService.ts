import { query } from '../database/connection';

export const listar = async (userId: string, dataInicio?: string, dataFim?: string) => {
  let sql = `
    SELECT g.*, c.nome as categoria_nome, c.cor as categoria_cor
    FROM gastos g
    LEFT JOIN categorias c ON g.categoria_id = c.id
    WHERE g.user_id = $1
  `;
  const params: unknown[] = [userId];

  if (dataInicio) { params.push(dataInicio); sql += ` AND g.data >= $${params.length}`; }
  if (dataFim)    { params.push(dataFim);    sql += ` AND g.data <= $${params.length}`; }
  sql += ' ORDER BY g.data DESC, g.created_at DESC';
  return (await query(sql, params)).rows;
};

export const resumo = async (userId: string, mes: string) => {
  const result = await query(
    `SELECT
      COALESCE(SUM(CASE WHEN tipo = 'entrada' THEN valor END), 0) AS total_entradas,
      COALESCE(SUM(CASE WHEN tipo = 'saida'   THEN valor END), 0) AS total_saidas,
      COALESCE(SUM(CASE WHEN tipo = 'entrada' THEN valor WHEN tipo = 'saida' THEN -valor END), 0) AS saldo
     FROM gastos WHERE user_id = $1 AND TO_CHAR(data, 'YYYY-MM') = $2`,
    [userId, mes]
  );
  return result.rows[0];
};

export const criar = async (userId: string, data: {
  descricao: string; valor: number; tipo: string; data: string; categoria_id?: string;
}) => {
  const categoriaId = data.categoria_id?.trim() ? data.categoria_id : null;
  const result = await query(
    `INSERT INTO gastos (user_id, descricao, valor, tipo, data, categoria_id)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [userId, data.descricao, data.valor, data.tipo, data.data, categoriaId]
  );
  return result.rows[0];
};

export const atualizar = async (id: string, userId: string, data: Record<string, unknown>) => {
  const fields = Object.keys(data).map((k, i) => `${k} = $${i + 3}`).join(', ');
  const result = await query(
    `UPDATE gastos SET ${fields} WHERE id = $1 AND user_id = $2 RETURNING *`,
    [id, userId, ...Object.values(data)]
  );
  return result.rows[0];
};

export const deletar = async (id: string, userId: string) => {
  await query('DELETE FROM gastos WHERE id = $1 AND user_id = $2', [id, userId]);
};

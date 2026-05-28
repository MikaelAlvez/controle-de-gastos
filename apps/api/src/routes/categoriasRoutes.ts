import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { query } from '../database/connection';

const router = Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  const r = await query('SELECT * FROM categorias WHERE user_id = $1 ORDER BY nome', [req.userId]);
  res.json(r.rows);
});

router.post('/', async (req, res) => {
  const { nome, cor } = req.body;
  const r = await query(
    'INSERT INTO categorias (user_id, nome, cor) VALUES ($1, $2, $3) RETURNING *',
    [req.userId, nome, cor ?? '#6366f1']
  );
  res.status(201).json(r.rows[0]);
});

router.delete('/:id', async (req, res) => {
  await query('DELETE FROM categorias WHERE id = $1 AND user_id = $2', [req.params.id, req.userId]);
  res.status(204).send();
});

export default router;

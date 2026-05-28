import { Router } from 'express';
import * as gastosController from '../controllers/gastosController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();
router.use(authMiddleware);
router.get('/',           gastosController.listar);
router.get('/resumo',     gastosController.resumo);
router.post('/',          gastosController.criar);
router.put('/:id',        gastosController.atualizar);
router.delete('/:id',     gastosController.deletar);
export default router;
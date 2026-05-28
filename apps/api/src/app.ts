import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import authRoutes    from './routes/authRoutes';
import gastosRoutes  from './routes/gastosRoutes';
import { query }     from './database/connection';
import categoriasRoutes from './routes/categoriasRoutes';
import fs            from 'fs';
import path          from 'path';

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

// Rotas
app.use('/api/auth',   authRoutes);
app.use('/api/gastos', gastosRoutes);
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));
app.use('/api/categorias', categoriasRoutes);

// Middleware de erro global
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err.message);
  res.status(400).json({ error: err.message });
});

// Iniciar servidor e rodar migration
const PORT = process.env.PORT || 3001;

const runMigrations = async () => {
  const sql = fs.readFileSync(
    path.join(__dirname, 'database/migrations/001_initial.sql'),
    'utf-8'
  );
  await query(sql);
  console.log('Migrations executadas');
};

app.listen(PORT, async () => {
  await runMigrations();
  console.log(`API rodando na porta ${PORT}`);
});
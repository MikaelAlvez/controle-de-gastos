export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: Date;
}

export interface Gasto {
  id: string;
  user_id: string;
  categoria_id: string | null;
  descricao: string;
  valor: number;
  tipo: 'entrada' | 'saida';
  data: string;
  created_at: Date;
}

export interface TokenPayload {
  userId: string;
  email: string;
}

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}
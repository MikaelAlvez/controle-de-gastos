export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Categoria {
  id: string;
  nome: string;
  cor: string;
  icone: string;
}

export interface Gasto {
  id: string;
  descricao: string;
  valor: number;
  tipo: 'entrada' | 'saida';
  data: string;
  categoria_id: string | null;
  categoria_nome?: string;
  categoria_cor?: string;
}

export interface Resumo {
  total_entradas: number;
  total_saidas: number;
  saldo: number;
}

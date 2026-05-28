import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Gasto, Resumo } from '@/types';
import { format } from 'date-fns';

export const useGastos = (mes?: string) => {
  const mesSelecionado = mes ?? format(new Date(), 'yyyy-MM');
  const [gastos, setGastos]   = useState<Gasto[]>([]);
  const [resumo, setResumo]   = useState<Resumo | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchGastos = async () => {
    setLoading(true);
    try {
      const [g, r] = await Promise.all([
        api.get(`/gastos?mes=${mesSelecionado}`),
        api.get(`/gastos/resumo?mes=${mesSelecionado}`),
      ]);
      setGastos(g.data);
      setResumo(r.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGastos(); }, [mesSelecionado]);

  const criar = async (data: Omit<Gasto, 'id'>) => {
    await api.post('/gastos', data);
    fetchGastos();
  };

  const deletar = async (id: string) => {
    await api.delete(`/gastos/${id}`);
    fetchGastos();
  };

  return { gastos, resumo, loading, criar, deletar, refetch: fetchGastos };
};

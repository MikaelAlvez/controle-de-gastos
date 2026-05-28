'use client';
import { useGastos }    from '@/hooks/useGastos';
import { format }       from 'date-fns';
import { ptBR }         from 'date-fns/locale';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';

const fmt = (v: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

export default function DashboardPage() {
  const { gastos, resumo, loading } = useGastos();

  if (loading) return <div className="p-6 text-gray-500">Carregando...</div>;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">
        {format(new Date(), 'MMMM yyyy', { locale: ptBR })}
      </h1>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-50 border border-green-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="bg-green-100 p-3 rounded-xl">
            <TrendingUp className="text-green-600 w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-green-600 font-medium">Entradas</p>
            <p className="text-xl font-bold text-green-800">{fmt(Number(resumo?.total_entradas ?? 0))}</p>
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="bg-red-100 p-3 rounded-xl">
            <TrendingDown className="text-red-600 w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-red-600 font-medium">Saídas</p>
            <p className="text-xl font-bold text-red-800">{fmt(Number(resumo?.total_saidas ?? 0))}</p>
          </div>
        </div>

        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="bg-indigo-100 p-3 rounded-xl">
            <Wallet className="text-indigo-600 w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-indigo-600 font-medium">Saldo</p>
            <p className={`text-xl font-bold ${Number(resumo?.saldo) >= 0 ? 'text-indigo-800' : 'text-red-800'}`}>
              {fmt(Number(resumo?.saldo ?? 0))}
            </p>
          </div>
        </div>
      </div>

      {/* Últimos gastos */}
      <div className="bg-white rounded-2xl border p-5">
        <h2 className="text-lg font-semibold mb-4">Últimas transações</h2>
        {gastos.length === 0 ? (
          <p className="text-gray-400 text-center py-8">Nenhuma transação este mês</p>
        ) : (
          <ul className="space-y-3">
            {gastos.slice(0, 10).map((g) => (
              <li key={g.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ background: g.categoria_cor ?? '#6b7280' }}
                  />
                  <div>
                    <p className="font-medium text-gray-800">{g.descricao}</p>
                    <p className="text-xs text-gray-400">
                      {g.categoria_nome} · {format(new Date(g.data + 'T00:00:00'), 'dd/MM')}
                    </p>
                  </div>
                </div>
                <span className={`font-semibold ${g.tipo === 'entrada' ? 'text-green-600' : 'text-red-600'}`}>
                  {g.tipo === 'entrada' ? '+' : '-'}{fmt(Number(g.valor))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
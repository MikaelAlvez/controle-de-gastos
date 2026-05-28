'use client';
import { useState, useEffect } from 'react';
import { useGastos } from '@/hooks/useGastos';
import { format, parseISO, isValid } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Plus, Trash2, ArrowUpRight, ArrowDownRight, Wallet } from 'lucide-react';
import api from '@/lib/api';
import { Categoria } from '@/types';

const fmt = (v: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

const safeDate = (d: string | Date, f: string) => {
  try {
    const date = typeof d === 'string' ? parseISO(d.slice(0, 10)) : d;
    return isValid(date) ? format(date, f, { locale: ptBR }) : '-';
  } catch { return '-'; }
};

function Modal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');
  const [form, setForm] = useState({
    descricao: '', valor: '', tipo: 'saida',
    data: format(new Date(), 'yyyy-MM-dd'), categoria_id: '',
  });

  useEffect(() => {
    api.get('/categorias').then(r => setCategorias(r.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    const valor = parseFloat(form.valor);
    if (!valor || valor <= 0) { setErro('Informe um valor válido'); return; }
    setSaving(true);
    try {
      await api.post('/gastos', {
        descricao: form.descricao, valor, tipo: form.tipo,
        data: form.data, categoria_id: form.categoria_id || null,
      });
      onSaved(); onClose();
    } catch (err: unknown) {
      setErro((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Erro ao salvar');
    } finally { setSaving(false); }
  };

  const inp = { width: '100%', background: '#1c1c1c', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '0.7rem 0.875rem', color: '#fff', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' as const };
  const lbl = { display: 'block', fontSize: '0.7rem', fontWeight: 500 as const, color: '#6b7280', textTransform: 'uppercase' as const, letterSpacing: '0.06em', marginBottom: '0.4rem' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 50 }} onClick={onClose}>
      <div style={{ background: '#131313', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '20px 20px 0 0', width: '100%', maxWidth: '460px', padding: '1.5rem 1.5rem 2rem' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>Nova transação</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#4b5563', fontSize: '1.5rem', cursor: 'pointer', lineHeight: 1, padding: '0 0.25rem' }}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.375rem', background: '#1c1c1c', borderRadius: '12px', padding: '0.25rem', marginBottom: '1rem' }}>
            {(['saida', 'entrada'] as const).map(t => (
              <button key={t} type="button" onClick={() => setForm(f => ({ ...f, tipo: t }))}
                style={{ padding: '0.6rem', borderRadius: '9px', border: 'none', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                  background: form.tipo === t ? (t === 'entrada' ? '#065f46' : '#7f1d1d') : 'transparent',
                  color: form.tipo === t ? (t === 'entrada' ? '#6ee7b7' : '#fca5a5') : '#4b5563' }}>
                {t === 'entrada' ? '↑ Entrada' : '↓ Saída'}
              </button>
            ))}
          </div>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={lbl}>Descrição</label>
            <input required value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} placeholder="Ex: Almoço, Salário..." style={inp} />
          </div>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={lbl}>Valor (R$)</label>
            <input required type="number" step="0.01" min="0.01" value={form.valor} onChange={e => setForm(f => ({ ...f, valor: e.target.value }))} placeholder="0,00" style={inp} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <label style={lbl}>Data</label>
              <input required type="date" value={form.data} onChange={e => setForm(f => ({ ...f, data: e.target.value }))} style={inp} />
            </div>
            <div>
              <label style={lbl}>Categoria</label>
              <select value={form.categoria_id} onChange={e => setForm(f => ({ ...f, categoria_id: e.target.value }))} style={{ ...inp, appearance: 'none' as const }}>
                <option value="">Nenhuma</option>
                {categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
          </div>
          {erro && <p style={{ color: '#f87171', fontSize: '0.8rem', textAlign: 'center', marginBottom: '0.75rem', background: 'rgba(239,68,68,0.08)', padding: '0.5rem', borderRadius: '8px' }}>{erro}</p>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem' }}>
            <button type="button" onClick={onClose} style={{ padding: '0.75rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', background: 'transparent', color: '#6b7280', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer' }}>Cancelar</button>
            <button type="submit" disabled={saving} style={{ padding: '0.75rem', borderRadius: '10px', border: 'none', background: form.tipo === 'entrada' ? '#059669' : 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', fontSize: '0.875rem', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.6 : 1 }}>
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { gastos, resumo, loading, deletar, refetch } = useGastos();
  const [modal, setModal] = useState(false);
  const saldo    = Number(resumo?.saldo ?? 0);
  const entradas = Number(resumo?.total_entradas ?? 0);
  const saidas   = Number(resumo?.total_saidas ?? 0);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
      <div style={{ width: '24px', height: '24px', border: '2px solid #6366f1', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
    </div>
  );

  return (
    <div style={{ padding: '2rem', maxWidth: '860px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.75rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <p style={{ fontSize: '0.7rem', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500, marginBottom: '0.25rem' }}>Visão geral</p>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em', textTransform: 'capitalize' }}>
            {format(new Date(), 'MMMM yyyy', { locale: ptBR })}
          </h1>
        </div>
        <button onClick={() => setModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', borderRadius: '12px', padding: '0.625rem 1.125rem', color: '#fff', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 20px rgba(99,102,241,0.3)', whiteSpace: 'nowrap' }}>
          <Plus size={16} /> Nova transação
        </button>
      </div>

      <div style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.06))', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '16px', padding: '1.5rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Wallet size={14} color="#818cf8" />
          <p style={{ fontSize: '0.7rem', color: '#818cf8', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Saldo do mês</p>
        </div>
        <p style={{ fontSize: '2.25rem', fontWeight: 800, color: saldo >= 0 ? '#fff' : '#f87171', letterSpacing: '-0.03em' }}>{fmt(saldo)}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <div style={{ background: '#0f1a16', border: '1px solid rgba(16,185,129,0.15)', borderRadius: '14px', padding: '1.125rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.625rem' }}>
            <p style={{ fontSize: '0.7rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 500 }}>Entradas</p>
            <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(16,185,129,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ArrowUpRight size={14} color="#34d399" />
            </div>
          </div>
          <p style={{ fontSize: '1.25rem', fontWeight: 700, color: '#34d399' }}>{fmt(entradas)}</p>
        </div>
        <div style={{ background: '#1a0f0f', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '14px', padding: '1.125rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.625rem' }}>
            <p style={{ fontSize: '0.7rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 500 }}>Saídas</p>
            <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ArrowDownRight size={14} color="#f87171" />
            </div>
          </div>
          <p style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f87171' }}>{fmt(saidas)}</p>
        </div>
      </div>

      <div style={{ background: '#0d0d0d', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <h2 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#e5e7eb' }}>Transações recentes</h2>
          <a href="/gastos" style={{ fontSize: '0.75rem', color: '#818cf8', textDecoration: 'none', fontWeight: 500 }}>Ver todas →</a>
        </div>
        {gastos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem', fontSize: '1.5rem' }}>📭</div>
            <p style={{ color: '#4b5563', fontSize: '0.875rem', marginBottom: '0.75rem' }}>Nenhuma transação este mês</p>
            <button onClick={() => setModal(true)} style={{ background: 'none', border: 'none', color: '#818cf8', fontSize: '0.875rem', cursor: 'pointer', fontWeight: 500 }}>
              + Adicionar primeira transação
            </button>
          </div>
        ) : (
          <div>
            {gastos.slice(0, 8).map((g, i) => (
              <div key={g.id}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.875rem 1.25rem', borderBottom: i < Math.min(gastos.length, 8) - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', transition: 'background 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: (g.categoria_cor ?? '#6366f1') + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: g.categoria_cor ?? '#6366f1', display: 'block' }} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontWeight: 500, color: '#e5e7eb', fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.descricao}</p>
                    <p style={{ fontSize: '0.7rem', color: '#4b5563', marginTop: '0.1rem' }}>
                      {g.categoria_nome ?? 'Sem categoria'} · {safeDate(g.data, 'dd MMM')}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', flexShrink: 0, marginLeft: '1rem' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.875rem', color: g.tipo === 'entrada' ? '#34d399' : '#f87171' }}>
                    {g.tipo === 'entrada' ? '+' : '-'}{fmt(Number(g.valor))}
                  </span>
                  <button onClick={() => deletar(g.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#374151', padding: '0.25rem', display: 'flex', alignItems: 'center', borderRadius: '6px' }}
                    onMouseEnter={e => { e.currentTarget.style.color = '#f87171'; e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = '#374151'; e.currentTarget.style.background = 'transparent'; }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {modal && <Modal onClose={() => setModal(false)} onSaved={refetch} />}
    </div>
  );
}

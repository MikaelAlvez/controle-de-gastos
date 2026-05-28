'use client';
import { useState, useEffect } from 'react';
import { format, parseISO, isValid, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Trash2, Plus, Calendar } from 'lucide-react';
import api from '@/lib/api';
import { Categoria, Gasto } from '@/types';

const fmt = (v: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

const safeDate = (d: string | Date, f: string) => {
  try {
    const date = typeof d === 'string' ? parseISO(d.slice(0, 10)) : d;
    return isValid(date) ? format(date, f, { locale: ptBR }) : '-';
  } catch { return '-'; }
};

export default function GastosPage() {
  const hoje = new Date();
  const [dataInicio, setDataInicio] = useState(format(startOfMonth(hoje), 'yyyy-MM-dd'));
  const [dataFim,    setDataFim]    = useState(format(endOfMonth(hoje),   'yyyy-MM-dd'));
  const [gastos,     setGastos]     = useState<Gasto[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [modal,      setModal]      = useState(false);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [saving,     setSaving]     = useState(false);
  const [erro,       setErro]       = useState('');
  const [form, setForm] = useState({
    descricao: '', valor: '', tipo: 'saida',
    data: format(hoje, 'yyyy-MM-dd'), categoria_id: '',
  });

  const fetchGastos = async () => {
    setLoading(true);
    try {
      const r = await api.get(`/gastos?data_inicio=${dataInicio}&data_fim=${dataFim}`);
      setGastos(r.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGastos(); }, [dataInicio, dataFim]);
  useEffect(() => { api.get('/categorias').then(r => setCategorias(r.data)).catch(() => {}); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    const valor = parseFloat(form.valor);
    if (!valor || valor <= 0) { setErro('Informe um valor válido'); return; }
    setSaving(true);
    try {
      await api.post('/gastos', { descricao: form.descricao, valor, tipo: form.tipo, data: form.data, categoria_id: form.categoria_id || null });
      setModal(false);
      setForm({ descricao: '', valor: '', tipo: 'saida', data: format(hoje, 'yyyy-MM-dd'), categoria_id: '' });
      fetchGastos();
    } catch (err: unknown) {
      setErro((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Erro ao salvar');
    } finally { setSaving(false); }
  };

  const deletar = async (id: string) => {
    await api.delete(`/gastos/${id}`);
    fetchGastos();
  };

  const inp = { width: '100%', background: '#1c1c1c', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '0.7rem 0.875rem', color: '#fff', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' as const };
  const lbl = { display: 'block', fontSize: '0.7rem', fontWeight: 500 as const, color: '#6b7280', textTransform: 'uppercase' as const, letterSpacing: '0.06em', marginBottom: '0.4rem' };

  const totalEntradas = gastos.filter(g => g.tipo === 'entrada').reduce((s, g) => s + Number(g.valor), 0);
  const totalSaidas   = gastos.filter(g => g.tipo === 'saida').reduce((s, g)   => s + Number(g.valor), 0);

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.75rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <p style={{ fontSize: '0.7rem', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500, marginBottom: '0.25rem' }}>Histórico</p>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em' }}>Transações</h1>
        </div>
        <button onClick={() => setModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', borderRadius: '12px', padding: '0.625rem 1.125rem', color: '#fff', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 20px rgba(99,102,241,0.3)', whiteSpace: 'nowrap' }}>
          <Plus size={16} /> Adicionar
        </button>
      </div>

      {/* Filtro de período */}
      <div style={{ background: '#0d0d0d', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px', padding: '1.25rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Calendar size={14} color="#818cf8" />
          <span style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Período</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div>
            <label style={lbl}>Data início</label>
            <input type="date" value={dataInicio} onChange={e => setDataInicio(e.target.value)}
              style={inp} />
          </div>
          <div>
            <label style={lbl}>Data fim</label>
            <input type="date" value={dataFim} onChange={e => setDataFim(e.target.value)}
              style={inp} />
          </div>
        </div>

        {/* Atalhos de período */}
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.875rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Este mês', inicio: startOfMonth(hoje), fim: endOfMonth(hoje) },
            { label: 'Mês passado', inicio: startOfMonth(new Date(hoje.getFullYear(), hoje.getMonth() - 1)), fim: endOfMonth(new Date(hoje.getFullYear(), hoje.getMonth() - 1)) },
            { label: 'Últimos 7 dias', inicio: new Date(hoje.getTime() - 6 * 86400000), fim: hoje },
            { label: 'Últimos 30 dias', inicio: new Date(hoje.getTime() - 29 * 86400000), fim: hoje },
            { label: 'Este ano', inicio: new Date(hoje.getFullYear(), 0, 1), fim: new Date(hoje.getFullYear(), 11, 31) },
          ].map(({ label, inicio, fim }) => {
            const iniStr = format(inicio, 'yyyy-MM-dd');
            const fimStr = format(fim,   'yyyy-MM-dd');
            const active = dataInicio === iniStr && dataFim === fimStr;
            return (
              <button key={label} onClick={() => { setDataInicio(iniStr); setDataFim(fimStr); }}
                style={{ padding: '0.35rem 0.75rem', borderRadius: '20px', border: '1px solid', fontSize: '0.75rem', fontWeight: 500, cursor: 'pointer', transition: 'all 0.15s',
                  background: active ? 'rgba(99,102,241,0.15)' : 'transparent',
                  borderColor: active ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.08)',
                  color: active ? '#a5b4fc' : '#6b7280' }}>
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mini resumo do período */}
      {!loading && gastos.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.625rem', marginBottom: '1rem' }}>
          <div style={{ background: '#0f1a16', border: '1px solid rgba(16,185,129,0.15)', borderRadius: '12px', padding: '0.875rem' }}>
            <p style={{ fontSize: '0.65rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.25rem' }}>Entradas</p>
            <p style={{ fontSize: '1rem', fontWeight: 700, color: '#34d399' }}>{fmt(totalEntradas)}</p>
          </div>
          <div style={{ background: '#1a0f0f', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '12px', padding: '0.875rem' }}>
            <p style={{ fontSize: '0.65rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.25rem' }}>Saídas</p>
            <p style={{ fontSize: '1rem', fontWeight: 700, color: '#f87171' }}>{fmt(totalSaidas)}</p>
          </div>
          <div style={{ background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: '12px', padding: '0.875rem' }}>
            <p style={{ fontSize: '0.65rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.25rem' }}>Saldo</p>
            <p style={{ fontSize: '1rem', fontWeight: 700, color: totalEntradas - totalSaidas >= 0 ? '#a5b4fc' : '#f87171' }}>{fmt(totalEntradas - totalSaidas)}</p>
          </div>
        </div>
      )}

      {/* Lista */}
      <div style={{ background: '#0d0d0d', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px', overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.8rem', color: '#4b5563' }}>
            {loading ? '...' : `${gastos.length} transaç${gastos.length !== 1 ? 'ões' : 'ão'} · ${safeDate(dataInicio, 'dd/MM')} → ${safeDate(dataFim, 'dd/MM/yyyy')}`}
          </span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#4b5563' }}>Carregando...</div>
        ) : gastos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📭</div>
            <p style={{ color: '#4b5563', fontSize: '0.875rem' }}>Nenhuma transação neste período</p>
          </div>
        ) : (
          gastos.map((g, i) => (
            <div key={g.id}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.875rem 1.25rem', borderBottom: i < gastos.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', transition: 'background 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: (g.categoria_cor ?? '#6366f1') + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: g.categoria_cor ?? '#6366f1', display: 'block' }} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontWeight: 500, color: '#e5e7eb', fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.descricao}</p>
                  <p style={{ fontSize: '0.7rem', color: '#4b5563', marginTop: '0.1rem' }}>
                    {g.categoria_nome ?? 'Sem categoria'} · {safeDate(g.data, 'dd MMM yyyy')}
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
          ))
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 50 }} onClick={() => setModal(false)}>
          <div style={{ background: '#131313', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '20px 20px 0 0', width: '100%', maxWidth: '460px', padding: '1.5rem 1.5rem 2rem' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>Nova transação</h2>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', color: '#4b5563', fontSize: '1.5rem', cursor: 'pointer', lineHeight: 1 }}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.375rem', background: '#1c1c1c', borderRadius: '12px', padding: '0.25rem', marginBottom: '1rem' }}>
                {(['saida', 'entrada'] as const).map(t => (
                  <button key={t} type="button" onClick={() => setForm(f => ({ ...f, tipo: t }))}
                    style={{ padding: '0.6rem', borderRadius: '9px', border: 'none', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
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
                <button type="button" onClick={() => setModal(false)} style={{ padding: '0.75rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', background: 'transparent', color: '#6b7280', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" disabled={saving} style={{ padding: '0.75rem', borderRadius: '10px', border: 'none', background: form.tipo === 'entrada' ? '#059669' : 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', fontSize: '0.875rem', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.6 : 1 }}>
                  {saving ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

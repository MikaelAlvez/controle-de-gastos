'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { Categoria } from '@/types';
import { Plus, Trash2, Tag } from 'lucide-react';

const CORES = ['#6366f1','#8b5cf6','#ec4899','#ef4444','#f97316','#f59e0b','#10b981','#14b8a6','#3b82f6','#6b7280'];

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading]       = useState(true);
  const [modal, setModal]           = useState(false);
  const [saving, setSaving]         = useState(false);
  const [form, setForm]             = useState({ nome: '', cor: CORES[0] });

  const fetchCategorias = useCallback(async () => {
    setLoading(true);
    try { const r = await api.get('/categorias'); setCategorias(r.data); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchCategorias(); }, [fetchCategorias]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/categorias', form);
      setModal(false);
      setForm({ nome: '', cor: CORES[0] });
      fetchCategorias();
    } finally { setSaving(false); }
  };

  const deletar = async (id: string) => {
    await api.delete(`/categorias/${id}`);
    fetchCategorias();
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <p style={{ fontSize: '0.7rem', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500, marginBottom: '0.25rem' }}>Organização</p>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em' }}>Categorias</h1>
        </div>
        <button onClick={() => setModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', borderRadius: '12px', padding: '0.625rem 1.125rem', color: '#fff', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 20px rgba(99,102,241,0.3)' }}>
          <Plus size={16} /> Nova categoria
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#4b5563' }}>Carregando...</div>
      ) : categorias.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#4b5563' }}>
          <Tag size={32} color="#374151" style={{ margin: '0 auto 1rem', display: 'block' }} />
          <p>Nenhuma categoria ainda</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.875rem' }}>
          {categorias.map(c => (
            <div key={c.id}
              style={{ background: '#0d0d0d', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '1.125rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', transition: 'border-color 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = c.cor + '50')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', minWidth: 0, flex: 1 }}>
                <div style={{ width: '36px', height: '36px', minWidth: '36px', borderRadius: '10px', background: c.cor + '20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: c.cor, display: 'block' }} />
                </div>
                <span style={{ fontWeight: 500, color: '#e5e7eb', fontSize: '0.9rem', wordBreak: 'break-word', lineHeight: 1.3 }}>{c.nome}</span>
              </div>
              <button onClick={() => deletar(c.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#374151', padding: '0.375rem', display: 'flex', borderRadius: '8px', flexShrink: 0 }}
                onMouseEnter={e => { e.currentTarget.style.color = '#f87171'; e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = '#374151'; e.currentTarget.style.background = 'transparent'; }}>
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '1rem' }}
          onClick={() => setModal(false)}>
          <div style={{ background: '#131313', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '20px', width: '100%', maxWidth: '360px', padding: '1.5rem' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>Nova categoria</h2>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', color: '#4b5563', fontSize: '1.5rem', cursor: 'pointer', lineHeight: 1 }}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1.125rem' }}>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 500, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>Nome</label>
                <input required value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                  placeholder="Ex: Alimentação, Lazer..."
                  style={{ width: '100%', background: '#1c1c1c', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '0.7rem 0.875rem', color: '#fff', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 500, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>Cor</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.875rem' }}>
                  {CORES.map(hex => (
                    <button key={hex} type="button" onClick={() => setForm(f => ({ ...f, cor: hex }))}
                      style={{ width: '30px', height: '30px', borderRadius: '50%', background: hex, border: form.cor === hex ? '2px solid #fff' : '2px solid transparent', cursor: 'pointer', transform: form.cor === hex ? 'scale(1.2)' : 'scale(1)', transition: 'all 0.15s' }} />
                  ))}
                </div>
                {/* Preview */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', background: '#1c1c1c', borderRadius: '10px', padding: '0.625rem 0.875rem' }}>
                  <div style={{ width: '28px', height: '28px', minWidth: '28px', borderRadius: '8px', background: form.cor + '25', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: form.cor, display: 'block' }} />
                  </div>
                  <span style={{ fontSize: '0.875rem', color: form.nome ? '#e5e7eb' : '#4b5563' }}>{form.nome || 'Prévia da categoria'}</span>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem' }}>
                <button type="button" onClick={() => setModal(false)}
                  style={{ padding: '0.75rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', background: 'transparent', color: '#6b7280', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer' }}>
                  Cancelar
                </button>
                <button type="submit" disabled={saving}
                  style={{ padding: '0.75rem', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', fontSize: '0.875rem', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.6 : 1 }}>
                  {saving ? 'Salvando...' : 'Criar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

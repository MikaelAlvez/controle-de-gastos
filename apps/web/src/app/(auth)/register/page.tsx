'use client';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

const schema = z.object({
  name: z.string().min(2, 'Nome muito curto'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});
type F = z.infer<typeof schema>;

export default function RegisterPage() {
  const router  = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } =
    useForm<F>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: F) => {
    try {
      const res = await api.post('/auth/register', data);
      setAuth(res.data.user, res.data.token);
      router.replace('/dashboard');
    } catch {
      setError('root', { message: 'Erro ao criar conta. Tente outro e-mail.' });
    }
  };

  const inputStyle = { width: '100%', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '0.75rem 1rem', color: '#fff', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' as const };
  const labelStyle = { display: 'block', fontSize: '0.75rem', fontWeight: 500, color: '#9ca3af', textTransform: 'uppercase' as const, letterSpacing: '0.05em', marginBottom: '0.5rem' };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontSize: '24px', fontWeight: 700, color: '#fff', boxShadow: '0 8px 32px rgba(99,102,241,0.3)' }}>$</div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', marginBottom: '0.25rem' }}>Criar conta</h1>
          <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Comece a controlar seus gastos</p>
        </div>

        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '20px', padding: '1.75rem' }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Nome</label>
              <input {...register('name')} placeholder="Seu nome completo" style={inputStyle} />
              {errors.name && <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.name.message}</p>}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>E-mail</label>
              <input {...register('email')} type="email" placeholder="seu@email.com" style={inputStyle} />
              {errors.email && <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.email.message}</p>}
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={labelStyle}>Senha</label>
              <input {...register('password')} type="password" placeholder="Mínimo 6 caracteres" style={inputStyle} />
              {errors.password && <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.password.message}</p>}
            </div>

            {errors.root && (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '12px', padding: '0.75rem', marginBottom: '1rem', textAlign: 'center' }}>
                <p style={{ color: '#f87171', fontSize: '0.875rem' }}>{errors.root.message}</p>
              </div>
            )}

            <button type="submit" disabled={isSubmitting}
              style={{ width: '100%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', borderRadius: '12px', padding: '0.875rem', color: '#fff', fontSize: '0.875rem', fontWeight: 600, cursor: isSubmitting ? 'not-allowed' : 'pointer', opacity: isSubmitting ? 0.7 : 1, boxShadow: '0 4px 16px rgba(99,102,241,0.25)' }}>
              {isSubmitting ? 'Criando...' : 'Criar conta'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.875rem', color: '#6b7280', marginTop: '1.5rem' }}>
          Já tem conta?{' '}
          <a href="/login" style={{ color: '#818cf8', fontWeight: 500, textDecoration: 'none' }}>Entrar</a>
        </p>
      </div>
    </div>
  );
}

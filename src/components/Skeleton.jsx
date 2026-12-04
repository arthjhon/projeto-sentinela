import React from 'react';
import '../styles/skeleton.css';

// Bloco de skeleton: ocupa o lugar do conteúdo enquanto ele carrega.
export const Skeleton = ({ w = '100%', h = '1em', r = 8, className = '', style }) => (
  <span
    className={`skeleton ${className}`}
    style={{ width: w, height: h, borderRadius: r, ...style }}
    aria-hidden="true"
  />
);

// Página inteira carregando (rotas e sessão): título, texto e três cards.
// variant="cartao": um card centralizado (tela de login).
export const PageSkeleton = ({ variant = 'pagina', label = 'Carregando' }) => (
  <div className={`page-skeleton page-skeleton-${variant}`} role="status" aria-label={label}>
    {variant === 'cartao' ? (
      <div className="page-skeleton-card">
        <Skeleton w={88} h={88} r={20} style={{ margin: '0 auto' }} />
        <Skeleton w="60%" h={26} style={{ margin: '28px auto 12px' }} />
        <Skeleton w="80%" h={14} style={{ margin: '0 auto 32px' }} />
        <Skeleton h={50} r={10} style={{ marginBottom: 16 }} />
        <Skeleton h={50} r={10} style={{ marginBottom: 28 }} />
        <Skeleton h={52} r={10} />
      </div>
    ) : (
      <>
        <Skeleton w="min(380px, 70%)" h={44} style={{ margin: '0 auto 18px' }} />
        <Skeleton w="min(520px, 85%)" h={16} style={{ margin: '0 auto 10px' }} />
        <Skeleton w="min(420px, 70%)" h={16} style={{ margin: '0 auto 56px' }} />
        <div className="page-skeleton-grid">
          {[0, 1, 2].map(i => (
            <div key={i} className="page-skeleton-card">
              <Skeleton w={44} h={44} r={12} />
              <Skeleton w="70%" h={20} style={{ margin: '20px 0 14px' }} />
              <Skeleton h={12} style={{ marginBottom: 8 }} />
              <Skeleton h={12} style={{ marginBottom: 8 }} />
              <Skeleton w="60%" h={12} />
            </div>
          ))}
        </div>
      </>
    )}
  </div>
);

export default Skeleton;

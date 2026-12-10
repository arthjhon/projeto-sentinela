// O painel entra por nome de usuário; o e-mail da conta é <username>@<domínio>.
// Desde 2026-12-10 o domínio é sentinela.eco.br (os endereços não têm caixa nem
// encaminhamento: e-mail para eles é recusado na entrada). Os domínios legados
// ficam como tentativa de reserva para contas ainda não migradas; tirar
// sentinela.app quando nenhuma conta usar mais esse domínio.
export const LOGIN_EMAIL_DOMAIN = 'sentinela.eco.br';
const LEGACY_DOMAINS = ['sentinela.app', 'sentinela.local'];

export function loginEmailCandidates(input) {
  const normalized = (input ?? '').toLowerCase().trim();
  if (!normalized) return [];
  if (normalized.includes('@')) return [normalized];
  return [LOGIN_EMAIL_DOMAIN, ...LEGACY_DOMAINS].map((d) => `${normalized}@${d}`);
}

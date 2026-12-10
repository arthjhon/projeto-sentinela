import { describe, it, expect } from 'vitest';
import { LOGIN_EMAIL_DOMAIN, loginEmailCandidates } from './loginEmail';

describe('loginEmailCandidates', () => {
  it('domínio das contas é sentinela.eco.br', () => {
    expect(LOGIN_EMAIL_DOMAIN).toBe('sentinela.eco.br');
  });

  it('username tenta o domínio atual primeiro e depois os legados, em ordem', () => {
    expect(loginEmailCandidates('arthur.jhonathas')).toEqual([
      'arthur.jhonathas@sentinela.eco.br',
      'arthur.jhonathas@sentinela.app',
      'arthur.jhonathas@sentinela.local',
    ]);
  });

  it('normaliza caixa e espaços', () => {
    expect(loginEmailCandidates('  Ana.Lima ')[0]).toBe('ana.lima@sentinela.eco.br');
  });

  it('e-mail completo é usado como veio, sem tentativas extras', () => {
    expect(loginEmailCandidates('Fulano@Exemplo.com')).toEqual(['fulano@exemplo.com']);
  });

  it('entrada vazia não gera candidato', () => {
    expect(loginEmailCandidates('   ')).toEqual([]);
    expect(loginEmailCandidates(undefined)).toEqual([]);
  });
});

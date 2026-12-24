import { describe, it, expect } from 'vitest';
import { exigeTrocaDeSenha } from './passwordGate';

describe('exigeTrocaDeSenha', () => {
  it('exige a troca quando a sessão existe e o perfil tem must_change_password', () => {
    expect(exigeTrocaDeSenha(true, { must_change_password: true })).toBe(true);
  });
  it('não exige sem sessão, sem perfil ou com o flag falso', () => {
    expect(exigeTrocaDeSenha(false, { must_change_password: true })).toBe(false);
    expect(exigeTrocaDeSenha(true, null)).toBe(false);
    expect(exigeTrocaDeSenha(true, { must_change_password: false })).toBe(false);
    expect(exigeTrocaDeSenha(true, {})).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { generateInviteCode } from '../src/lib/invite-code';

describe('generateInviteCode', () => {
  it('gera códigos de 6 caracteres dentro do alfabeto sem ambiguidade', () => {
    const code = generateInviteCode();
    expect(code).toHaveLength(6);
    expect(code).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
  });

  it('gera códigos não repetidos em amostra', () => {
    const codes = new Set<string>();
    for (let i = 0; i < 5000; i++) {
      codes.add(generateInviteCode());
    }
    expect(codes.size).toBeGreaterThan(4990);
  });
});

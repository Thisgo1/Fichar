export interface DiceRollResult {
  total: number;
  rolls: number[];
  bonus: number;
  formula: string;
}

const FORMULA_REGEX = /^(\d+)d(\d+)([+-]\d+)?$/i;
const FLAT_REGEX = /^([+-]?\d+)$/;

export function parseAndRollDice(rawFormula: string, critico = false): DiceRollResult {
  const formula = rawFormula.replace(/\s+/g, '');
  const flatMatch = formula.match(FLAT_REGEX);
  if (flatMatch) {
    const val = Math.max(0, Number(flatMatch[1]));
    return { total: val, rolls: [], bonus: val, formula };
  }

  const match = formula.match(FORMULA_REGEX);
  if (!match) {
    throw new Error(`Fórmula de dados inválida: ${rawFormula}`);
  }

  const count = Math.min(20, Math.max(1, Number(match[1]))) * (critico ? 2 : 1);
  const sides = Math.min(100, Math.max(2, Number(match[2])));
  const bonus = match[3] ? Number(match[3]) : 0;

  const rolls: number[] = [];
  let sum = 0;
  for (let i = 0; i < count; i++) {
    const r = 1 + Math.floor(Math.random() * sides);
    rolls.push(r);
    sum += r;
  }

  return {
    total: Math.max(0, sum + bonus),
    rolls,
    bonus,
    formula,
  };
}

export function rollD20(bonus: number): { d20: number; total: number; critico: boolean; falhaCritica: boolean } {
  const d20 = 1 + Math.floor(Math.random() * 20);
  return {
    d20,
    total: d20 + bonus,
    critico: d20 === 20,
    falhaCritica: d20 === 1,
  };
}

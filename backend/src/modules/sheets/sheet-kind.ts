export const SHEET_KINDS = ['PERSONAGEM', 'MONSTRO', 'NPC', 'ITEM', 'FAMILIAR'] as const;

export type SheetKind = (typeof SHEET_KINDS)[number];

export function isSheetKind(raw: unknown): raw is SheetKind {
  return typeof raw === 'string' && (SHEET_KINDS as readonly string[]).includes(raw);
}

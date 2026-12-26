export interface MarioRecord {
  score: number;
  level: number;
  coins: number;
  won: boolean;
  date: string;
}

export function readMarioRecords(value: unknown): MarioRecord[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is MarioRecord => !!item &&
    Number.isFinite(item.score) && (item.score > 0 || (item.score === 0 && item.won === true)) && Number.isInteger(item.level) && item.level > 0 &&
    Number.isFinite(item.coins) && item.coins >= 0 && typeof item.won === 'boolean' &&
    typeof item.date === 'string' && Number.isFinite(Date.parse(item.date)))
    .sort((a, b) => b.score - a.score || Date.parse(b.date) - Date.parse(a.date)).slice(0, 10);
}

export function addMarioRecord(records: MarioRecord[], record: MarioRecord): MarioRecord[] {
  return readMarioRecords([...records, record]);
}

import type { CardData } from '../types/card';

const STORAGE_KEY = 'kardgame-tenpure:cards:v1';

export function loadCards(): CardData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as CardData[];
  } catch (err) {
    console.error('[storage] failed to load cards', err);
    return [];
  }
}

export function saveCards(cards: CardData[]): { ok: true } | { ok: false; error: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    const message = isQuota
      ? 'localStorage の容量上限に達しました。古いカードを削除するか、画像サイズを下げてください。'
      : '保存に失敗しました。';
    console.error('[storage] failed to save cards', err);
    return { ok: false, error: message };
  }
}

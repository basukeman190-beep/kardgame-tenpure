import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCardStore } from '../stores/cardStore';
import type { CardType } from '../types/card';
import { CARD_TYPE_LABELS } from '../types/card';
import CardGrid from '../components/CardGrid';

type Filter = 'all' | CardType;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: '全て' },
  { value: 'virus', label: CARD_TYPE_LABELS.virus },
  { value: 'bacteria', label: CARD_TYPE_LABELS.bacteria },
  { value: 'medicine', label: CARD_TYPE_LABELS.medicine },
  { value: 'support', label: CARD_TYPE_LABELS.support },
];

export default function HomePage() {
  const cards = useCardStore((s) => s.cards);
  const deleteCard = useCardStore((s) => s.deleteCard);
  const saveError = useCardStore((s) => s.saveError);
  const clearSaveError = useCardStore((s) => s.clearSaveError);
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? cards : cards.filter((c) => c.type === filter)),
    [cards, filter],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">カードゲーム制作</h1>
        <div className="flex gap-2">
          <Link
            to="/cards/new"
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            ＋ 新規作成
          </Link>
          <Link
            to="/print"
            className="rounded bg-gray-700 px-4 py-2 text-white hover:bg-gray-800"
          >
            🖨 印刷する
          </Link>
        </div>
      </header>

      {saveError && (
        <div className="mb-4 flex items-start justify-between gap-4 rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          <span>{saveError}</span>
          <button onClick={clearSaveError} className="text-red-500 hover:text-red-700">
            ✕
          </button>
        </div>
      )}

      <nav className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`rounded-full border px-4 py-1.5 text-sm transition ${
              filter === f.value
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {f.label}
            <span className="ml-1 text-xs opacity-70">
              ({filter === 'all' ? cards.length : cards.filter((c) => c.type === f.value).length})
            </span>
          </button>
        ))}
      </nav>

      <CardGrid cards={filtered} onDelete={deleteCard} />
    </div>
  );
}

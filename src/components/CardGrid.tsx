import { Link } from 'react-router-dom';
import type { CardData } from '../types/card';
import { CARD_TYPE_LABELS } from '../types/card';
import CardPreview from './CardPreview';

interface CardGridProps {
  cards: CardData[];
  onDelete: (id: string) => void;
}

const TYPE_BADGE: Record<CardData['type'], string> = {
  virus: 'bg-purple-700 text-white',
  bacteria: 'bg-emerald-700 text-white',
  medicine: 'bg-blue-700 text-white',
  support: 'bg-pink-700 text-white',
};

export default function CardGrid({ cards, onDelete }: CardGridProps) {
  if (cards.length === 0) {
    return (
      <div className="rounded border border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">
        まだカードがありません。「新規作成」から最初のカードを追加してください。
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {cards.map((card) => (
        <div key={card.id} className="flex flex-col gap-2 rounded-lg bg-white p-3 shadow">
          <CardPreview card={card} />
          <div className="flex items-center justify-between gap-2">
            <span className="line-clamp-1 font-semibold text-gray-800">
              {card.name || '(無題)'}
            </span>
            <span className={`rounded px-2 py-0.5 text-xs ${TYPE_BADGE[card.type]}`}>
              {CARD_TYPE_LABELS[card.type]}
            </span>
          </div>
          <div className="flex gap-2">
            <Link
              to={`/cards/${card.id}/edit`}
              className="flex-1 rounded bg-gray-700 px-3 py-1.5 text-center text-sm text-white hover:bg-gray-800"
            >
              編集
            </Link>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`「${card.name || '(無題)'}」を削除しますか？`)) {
                  onDelete(card.id);
                }
              }}
              className="rounded bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
            >
              削除
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

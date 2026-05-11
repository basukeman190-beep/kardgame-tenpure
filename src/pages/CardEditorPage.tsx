import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCardStore } from '../stores/cardStore';
import type { CardData, CardType } from '../types/card';
import CardForm from '../components/CardForm';
import CardPreview from '../components/CardPreview';

function makeBlankCard(type: CardType = 'virus'): CardData {
  const now = Date.now();
  const id = (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
    ? crypto.randomUUID()
    : `card-${now}-${Math.random().toString(36).slice(2, 8)}`;
  const base = { id, name: '', description: '', illustrationImage: null, createdAt: now, updatedAt: now };
  if (type === 'support') return { ...base, type: 'support' };
  if (type === 'bacteria') {
    return { ...base, type: 'bacteria', trait: '', psychicEffect: 0, nerveBlock: 0, analgesic: 0, antibacterial: 0 };
  }
  if (type === 'medicine') {
    return { ...base, type: 'medicine', trait: '', psychicEffect: 0, nerveBlock: 0, analgesic: 0, effectType: 'antiviral', effectValue: 0 };
  }
  return { ...base, type: 'virus', trait: '', psychicEffect: 0, nerveBlock: 0, analgesic: 0, antiviral: 0 };
}

export default function CardEditorPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const cards = useCardStore((s) => s.cards);
  const addCard = useCardStore((s) => s.addCard);
  const updateCard = useCardStore((s) => s.updateCard);
  const saveError = useCardStore((s) => s.saveError);
  const clearSaveError = useCardStore((s) => s.clearSaveError);

  const isNew = !id;
  const original = useMemo(() => cards.find((c) => c.id === id), [cards, id]);

  const [draft, setDraft] = useState<CardData>(() => original ?? makeBlankCard());
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isNew && original && draft.id !== original.id) {
      setDraft(original);
    }
  }, [original, isNew, draft.id]);

  const onChangeDraft = (next: CardData) => {
    setDraft(next);
    setDirty(true);
  };

  const onSave = () => {
    if (!draft.name.trim()) {
      setError('名前を入力してください');
      return;
    }
    setError(null);
    clearSaveError();
    const now = Date.now();
    const toSave: CardData = { ...draft, updatedAt: now };
    if (isNew) {
      addCard(toSave);
    } else {
      updateCard(toSave);
    }
    if (useCardStore.getState().saveError) {
      return;
    }
    navigate('/');
  };

  const onCancel = () => {
    if (dirty && !window.confirm('編集内容を破棄してもよいですか？')) return;
    navigate('/');
  };

  if (!isNew && !original) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <p className="text-gray-700">カードが見つかりませんでした。</p>
        <Link to="/" className="text-blue-600 underline">
          一覧に戻る
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800">
          {isNew ? '新規カード作成' : 'カード編集'}
        </h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded bg-gray-300 px-4 py-2 text-gray-800 hover:bg-gray-400"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={onSave}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            保存
          </button>
        </div>
      </header>

      {error && (
        <div className="mb-3 rounded border border-red-300 bg-red-50 p-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {saveError && (
        <div className="mb-3 flex items-start justify-between gap-4 rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          <span>{saveError}</span>
          <button onClick={clearSaveError} className="text-red-500 hover:text-red-700">
            ✕
          </button>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-lg bg-white p-4 shadow">
          <CardForm card={draft} isNew={isNew} onChange={onChangeDraft} />
        </section>
        <section className="rounded-lg bg-white p-4 shadow">
          <h2 className="mb-3 text-sm font-medium text-gray-600">プレビュー</h2>
          <div className="mx-auto max-w-xs">
            <CardPreview card={draft} />
          </div>
        </section>
      </div>
    </div>
  );
}

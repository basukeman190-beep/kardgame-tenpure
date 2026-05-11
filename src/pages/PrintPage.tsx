import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCardStore } from '../stores/cardStore';
import type { CardData } from '../types/card';
import { CARDS_PER_PAGE, PrintPage as A4Page } from '../components/PrintLayout';
import { captureElementToPdfPage, createA4Pdf, downloadPdf } from '../utils/pdfGenerator';

export default function PrintPage() {
  const cards = useCardStore((s) => s.cards);
  const [counts, setCounts] = useState<Record<string, number>>(() =>
    Object.fromEntries(cards.map((c) => [c.id, 1])),
  );
  const [selected, setSelected] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(cards.map((c) => [c.id, true])),
  );
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const printRefs = useRef<(HTMLDivElement | null)[]>([]);
  const printContainerRef = useRef<HTMLDivElement>(null);

  const pages: CardData[][] = useMemo(() => {
    const expanded: CardData[] = [];
    cards.forEach((c) => {
      if (!selected[c.id]) return;
      const n = Math.max(1, counts[c.id] ?? 1);
      for (let i = 0; i < n; i++) expanded.push(c);
    });
    const result: CardData[][] = [];
    for (let i = 0; i < expanded.length; i += CARDS_PER_PAGE) {
      result.push(expanded.slice(i, i + CARDS_PER_PAGE));
    }
    return result;
  }, [cards, selected, counts]);

  const totalCount = pages.reduce((sum, p) => sum + p.length, 0);

  const onPrint = () => {
    console.log('[print] clicked, totalCount=', totalCount, 'pages=', pages.length);
    if (totalCount === 0) {
      setError('印刷するカードを1枚以上選択してください');
      return;
    }
    setError(null);
    // React のレンダリングを待ってから print を呼ぶ
    setTimeout(() => {
      try {
        window.print();
      } catch (err) {
        console.error('[print] window.print() failed:', err);
        alert('印刷ダイアログを開けませんでした。ブラウザのコンソールを確認してください。');
      }
    }, 100);
  };

  const onGenerate = async () => {
    if (totalCount === 0) {
      setError('印刷するカードを1枚以上選択してください');
      return;
    }
    setError(null);
    setGenerating(true);

    const container = printContainerRef.current;
    const prev = {
      display: container?.style.display ?? '',
      position: container?.style.position ?? '',
      left: container?.style.left ?? '',
      top: container?.style.top ?? '',
    };
    if (container) {
      container.style.display = 'block';
      container.style.position = 'fixed';
      container.style.left = '-99999px';
      container.style.top = '0';
    }
    await new Promise((r) => setTimeout(r, 150));

    try {
      const pdf = createA4Pdf();
      let idx = 0;
      for (const el of printRefs.current) {
        if (el) await captureElementToPdfPage(pdf, el, idx++);
      }
      downloadPdf(pdf, `cards-${Date.now()}.pdf`);
    } catch (err) {
      console.error(err);
      setError('PDF生成に失敗しました');
    } finally {
      if (container) {
        container.style.display = prev.display;
        container.style.position = prev.position;
        container.style.left = prev.left;
        container.style.top = prev.top;
      }
      setGenerating(false);
    }
  };

  if (cards.length === 0) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <p className="mb-4 text-gray-700">印刷できるカードがまだありません。</p>
        <Link to="/" className="text-blue-600 underline">
          ← 一覧に戻る
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 py-6 print-screen-only">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-gray-800">印刷設定</h1>
          <div className="flex flex-wrap gap-2">
            <Link to="/" className="rounded bg-gray-300 px-4 py-2 text-gray-800 hover:bg-gray-400">
              ← 一覧へ
            </Link>
            <button
              type="button"
              onClick={onPrint}
              className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
            >
              🖨 ブラウザで印刷（推奨）
            </button>
            <button
              type="button"
              onClick={onGenerate}
              disabled={generating}
              className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {generating ? 'PDF生成中...' : 'PDFをダウンロード'}
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-3 rounded border border-red-300 bg-red-50 p-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="mb-4 rounded bg-white p-4 shadow">
          <h2 className="mb-2 font-semibold text-gray-800">印刷するカードと枚数</h2>
          <div className="space-y-1">
            {cards.map((c) => (
              <label key={c.id} className="flex items-center gap-3 rounded px-2 py-1 hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={selected[c.id] ?? false}
                  onChange={(e) => setSelected((s) => ({ ...s, [c.id]: e.target.checked }))}
                />
                <span className="flex-1 truncate">{c.name || '(無題)'}</span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={counts[c.id] ?? 1}
                  onChange={(e) =>
                    setCounts((s) => ({ ...s, [c.id]: Math.max(1, Number(e.target.value) || 1) }))
                  }
                  disabled={!selected[c.id]}
                  className="w-16 rounded border border-gray-300 px-2 py-1 text-right"
                />
                <span className="text-xs text-gray-500">枚</span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-sm text-gray-600">
            合計: {totalCount} 枚 / {pages.length} ページ（A4・3×3）
          </p>
        </section>

        <section className="mb-4 rounded bg-white p-4 shadow">
          <h2 className="mb-2 font-semibold text-gray-800">印刷の手順</h2>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-gray-700">
            <li>
              <strong>「ブラウザで印刷（推奨）」</strong>を押すと、ブラウザの印刷ダイアログが開きます
            </li>
            <li>
              プリンターを選んで両面印刷（短辺とじ）にすれば、そのまま両面印刷できます
            </li>
            <li>
              プリンター選択で「PDFとして保存」を選べば、見た目通りのPDFファイルが保存できます
            </li>
            <li>印刷後は点線に沿って切り取り</li>
          </ol>
          <p className="mt-2 text-xs text-gray-500">
            ※「PDFをダウンロード」は html2canvas で生成するため文字の崩れが発生することがあります。
            ブラウザ印刷のほうが綺麗です。
          </p>
        </section>

        <section className="overflow-x-auto rounded bg-gray-200 p-4">
          <h2 className="mb-2 font-semibold text-gray-800">レイアウトプレビュー</h2>
          <div className="space-y-4">
            {pages.map((page, i) => (
              <div key={`front-${i}`} className="inline-block shadow-lg">
                <p className="mb-1 text-xs text-gray-600">表面 ページ {i + 1}</p>
                <div className="origin-top-left scale-50 sm:scale-75">
                  <A4Page cards={page} isBack={false} />
                </div>
              </div>
            ))}
            {pages.map((page, i) => (
              <div key={`back-${i}`} className="inline-block shadow-lg">
                <p className="mb-1 text-xs text-gray-600">裏面 ページ {i + 1}</p>
                <div className="origin-top-left scale-50 sm:scale-75">
                  <A4Page cards={page} isBack={true} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ブラウザ印刷時のみ表示される印刷専用レイアウト（全A4ページを実寸で並べる） */}
      <div className="print-only" ref={printContainerRef}>
        {pages.map((page, i) => (
          <div key={`p-front-${i}`} className="print-page">
            <A4Page
              ref={(el) => {
                printRefs.current[i] = el;
              }}
              cards={page}
              isBack={false}
            />
          </div>
        ))}
        {pages.map((page, i) => (
          <div key={`p-back-${i}`} className="print-page">
            <A4Page
              ref={(el) => {
                printRefs.current[pages.length + i] = el;
              }}
              cards={page}
              isBack={true}
            />
          </div>
        ))}
      </div>
    </>
  );
}

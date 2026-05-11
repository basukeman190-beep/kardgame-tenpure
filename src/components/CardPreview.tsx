import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { CardData, MedicineCard, VirusCard, BacteriaCard } from '../types/card';
import { CARD_LAYOUTS, CARD_TEMPLATE_IMAGES, type BoxArea } from '../config/cardTemplates';

interface CardPreviewProps {
  card: CardData;
  className?: string;
}

const boxStyle = (b: BoxArea): CSSProperties => ({
  position: 'absolute',
  top: b.top,
  left: b.left,
  width: b.width,
  height: b.height,
});

function StatList({
  card,
  cardWidthPx,
}: {
  card: VirusCard | BacteriaCard | MedicineCard;
  cardWidthPx: number;
}) {
  let effectLabel: string;
  let effectValue: number;
  if (card.type === 'virus') {
    effectLabel = '抗ウイルス';
    effectValue = card.antiviral;
  } else if (card.type === 'bacteria') {
    effectLabel = '抗菌';
    effectValue = card.antibacterial;
  } else {
    effectLabel = card.effectType === 'antiviral' ? '抗ウイルス' : '抗菌';
    effectValue = card.effectValue;
  }
  const rows: { label: string; value: number; top: string }[] = [
    { label: effectLabel, value: effectValue, top: '10%' },
    { label: '精神作用', value: card.psychicEffect, top: '30%' },
    { label: '神経ブロック', value: card.nerveBlock, top: '50%' },
    { label: '鎮痛性', value: card.analgesic, top: '70%' },
  ];
  const isLightBg = card.type === 'medicine';
  const textColor = isLightBg ? 'text-gray-900' : 'text-white';
  const shadow = isLightBg ? 'drop-shadow-sm' : '[text-shadow:0_1px_2px_rgba(0,0,0,0.8)]';
  const labelPx = cardWidthPx * 0.032;
  const valuePx = cardWidthPx * 0.045;
  return (
    <div className={`relative h-full leading-tight ${textColor}`}>
      {rows.map((r) => (
        <div
          key={r.label}
          style={{ position: 'absolute', top: r.top, left: 0, right: 0 }}
          className="flex items-center justify-between font-bold"
        >
          <span style={{ fontSize: `${labelPx}px` }} className={`whitespace-nowrap ${shadow}`}>
            {r.label}
          </span>
          <span style={{ fontSize: `${valuePx}px` }} className={`tabular-nums ${shadow}`}>
            {r.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function CardPreview({ card, className = '' }: CardPreviewProps) {
  const layout = CARD_LAYOUTS[card.type];
  const template = CARD_TEMPLATE_IMAGES[card.type];
  const rootRef = useRef<HTMLDivElement>(null);
  const [cardWidthPx, setCardWidthPx] = useState(238);
  const [illustrationError, setIllustrationError] = useState(false);
  const [templateError, setTemplateError] = useState(false);

  useEffect(() => {
    setIllustrationError(false);
  }, [card.illustrationImage]);

  useEffect(() => {
    setTemplateError(false);
  }, [template]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setCardWidthPx(w);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const namePx = cardWidthPx * 0.07;
  const traitPx = cardWidthPx * 0.045;
  const descPx = cardWidthPx * 0.04;
  const phPx = cardWidthPx * 0.03;
  const padPx = cardWidthPx * 0.02;

  return (
    <div
      ref={rootRef}
      className={`relative aspect-card h-full w-full overflow-hidden rounded-[5%] bg-black ${className}`}
    >
      {/* イラスト枠（最背面） */}
      <div style={{ ...boxStyle(layout.illustration), zIndex: 0 }} className="overflow-hidden">
        {card.illustrationImage && !illustrationError ? (
          <img
            src={card.illustrationImage}
            alt=""
            style={{ transform: `scale(${card.illustrationScale ?? 1})`, transformOrigin: 'center' }}
            className="h-full w-full object-cover"
            draggable={false}
            onError={() => setIllustrationError(true)}
          />
        ) : (
          <div
            style={{ fontSize: `${phPx}px` }}
            className="flex h-full w-full items-center justify-center bg-black/10 text-white/70"
          >
            {illustrationError ? 'イラスト読み込み失敗' : 'イラスト未設定'}
          </div>
        )}
      </div>

      {/* テンプレート画像 */}
      {!templateError ? (
        <img
          src={template}
          alt=""
          aria-hidden
          style={{ zIndex: 5 }}
          className="pointer-events-none absolute inset-0 h-full w-full select-none"
          draggable={false}
          onError={() => setTemplateError(true)}
        />
      ) : (
        <div
          aria-hidden
          style={{ zIndex: 5 }}
          className="pointer-events-none absolute inset-0 h-full w-full bg-gray-200/30"
        />
      )}

      {/* 名前 */}
      <div
        style={{
          ...boxStyle(layout.name),
          fontSize: `${namePx}px`,
          lineHeight: 1.1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          paddingLeft: `${padPx / 2}px`,
          paddingRight: `${padPx / 2}px`,
          zIndex: 10,
          color: '#ffffff',
          WebkitTextFillColor: '#ffffff',
        }}
        className="font-bold"
      >
        {card.name || '(名前未設定)'}
      </div>

      {card.type !== 'support' && layout.trait && (
        <div
          style={{
            ...boxStyle(layout.trait),
            fontSize: `${traitPx}px`,
            paddingLeft: `${padPx}px`,
            paddingRight: `${padPx}px`,
            zIndex: 10,
          }}
          className="flex items-center overflow-hidden whitespace-pre-wrap text-left font-semibold leading-tight text-gray-800"
        >
          {card.trait || '(とくせい)'}
        </div>
      )}

      <div
        style={{
          ...boxStyle(layout.description),
          fontSize: `${descPx}px`,
          padding: `${padPx}px`,
          zIndex: 10,
        }}
        className="overflow-hidden whitespace-pre-wrap leading-tight text-gray-800"
      >
        {card.description || '(せつめい)'}
      </div>

      {card.type !== 'support' && layout.stats && (
        <div style={{ ...boxStyle(layout.stats), zIndex: 10 }}>
          <StatList card={card} cardWidthPx={cardWidthPx} />
        </div>
      )}
    </div>
  );
}

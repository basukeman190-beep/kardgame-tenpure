import { forwardRef } from 'react';
import type { CardData } from '../types/card';
import CardPreview from './CardPreview';
import CardBack from './CardBack';

export const A4_MM = { width: 210, height: 297 };
export const CARD_MM = { width: 63, height: 88 };
export const COLS = 3;
export const ROWS = 3;
export const CARDS_PER_PAGE = COLS * ROWS;
const MARGIN_X = (A4_MM.width - CARD_MM.width * COLS) / 2;
const MARGIN_Y = (A4_MM.height - CARD_MM.height * ROWS) / 2;

interface PrintPageProps {
  cards: CardData[];
  isBack: boolean;
}

const A4_STYLE = {
  width: `${A4_MM.width}mm`,
  height: `${A4_MM.height}mm`,
  paddingLeft: `${MARGIN_X}mm`,
  paddingRight: `${MARGIN_X}mm`,
  paddingTop: `${MARGIN_Y}mm`,
  paddingBottom: `${MARGIN_Y}mm`,
  boxSizing: 'border-box' as const,
  background: 'white',
};

const CELL_STYLE = {
  width: `${CARD_MM.width}mm`,
  height: `${CARD_MM.height}mm`,
};

export const PrintPage = forwardRef<HTMLDivElement, PrintPageProps>(function PrintPage(
  { cards, isBack },
  ref,
) {
  // 裏面は表面を左右反転した順序で配置（両面印刷時に対応位置に出るよう）
  const ordered = isBack ? mirrorRowOrder(cards) : cards;
  const padded = [...ordered];
  while (padded.length < CARDS_PER_PAGE) padded.push(null as unknown as CardData);

  return (
    <div ref={ref} style={A4_STYLE} className="relative">
      <div
        className="grid h-full w-full"
        style={{
          gridTemplateColumns: `repeat(${COLS}, ${CARD_MM.width}mm)`,
          gridTemplateRows: `repeat(${ROWS}, ${CARD_MM.height}mm)`,
        }}
      >
        {padded.map((card, i) => (
          <div
            key={i}
            style={{ ...CELL_STYLE, boxSizing: 'border-box' }}
            className="relative border border-dashed border-gray-400"
          >
            {card ? (isBack ? <CardBack /> : <CardPreview card={card} />) : null}
          </div>
        ))}
      </div>
    </div>
  );
});

function mirrorRowOrder(cards: CardData[]): CardData[] {
  const rows: CardData[][] = [];
  for (let r = 0; r < ROWS; r++) {
    rows.push(cards.slice(r * COLS, r * COLS + COLS));
  }
  return rows.flatMap((row) => {
    const padded = [...row];
    while (padded.length < COLS) padded.push(null as unknown as CardData);
    return padded.reverse();
  });
}

import type { CardType } from '../types/card';
import templateVirus from '../assets/template-virus.png';
import templateBacteria from '../assets/template-bacteria.png';
import templateMedicine from '../assets/template-medicine.png';
import templateSupport from '../assets/template-support.png';
import cardBack from '../assets/card-back.jpg';

export const CARD_BACK_IMAGE = cardBack;

export const CARD_TEMPLATE_IMAGES: Record<CardType, string> = {
  virus: templateVirus,
  bacteria: templateBacteria,
  medicine: templateMedicine,
  support: templateSupport,
};

export interface BoxArea {
  top: string;
  left: string;
  width: string;
  height: string;
}

export interface CardLayout {
  illustration: BoxArea;
  name: BoxArea;
  trait?: BoxArea;
  description: BoxArea;
  stats?: BoxArea;
}

// 実画像から実測した座標。微調整は引き続き必要。
// virus / bacteria / medicine は同じレイアウト構造（テンプレ画像のドリップ装飾の下部に名前を載せる）
const STAT_LAYOUT_VBM: CardLayout = {
  // 16:9 比率（カードの 63:88 アスペクト比を考慮: width × 9/16 × 63/88 ≈ width × 0.402 = height%）
  illustration: { top: '17%', left: '8%', width: '84%', height: '36%' },
  name: { top: '5%', left: '25%', width: '68%', height: '10%' },
  trait: { top: '58%', left: '6%', width: '88%', height: '10%' },
  description: { top: '70%', left: '6%', width: '56%', height: '28%' },
  // 絵と被らないよう右側に寄せる。ラベル（左）と数値（右）の間にテンプレートのアイコンが見える
  stats: { top: '70%', left: '68%', width: '24%', height: '28%' },
};

// テンプレート画像のデザインに合わせて全体を平行移動するヘルパー
const shift = (l: CardLayout, dx: number, dy: number): CardLayout => {
  const move = (b: BoxArea): BoxArea => ({
    ...b,
    left: `${parseFloat(b.left) + dx}%`,
    top: `${parseFloat(b.top) + dy}%`,
  });
  return {
    illustration: move(l.illustration),
    name: move(l.name),
    trait: l.trait ? move(l.trait) : undefined,
    description: move(l.description),
    stats: l.stats ? move(l.stats) : undefined,
  };
};

// 特定の枠だけ位置調整するヘルパー
const nudgeBox = (
  l: CardLayout,
  key: 'description' | 'trait' | 'name' | 'illustration' | 'stats',
  dx: number,
  dy: number,
): CardLayout => {
  const box = l[key];
  if (!box) return l;
  return {
    ...l,
    [key]: {
      ...box,
      left: `${parseFloat(box.left) + dx}%`,
      top: `${parseFloat(box.top) + dy}%`,
    },
  };
};

export const CARD_LAYOUTS: Record<CardType, CardLayout> = {
  // ウイルス: せつめい +1/+1、とくせい -0/-2
  virus: nudgeBox(nudgeBox(STAT_LAYOUT_VBM, 'description', 1, 1), 'trait', 0, -0.6),
  // 細菌: 全体 +1/+1 シフト、イラスト拡大、とくせい上に -1、名前を上に -2
  bacteria: nudgeBox(
    nudgeBox(
      {
        ...shift(STAT_LAYOUT_VBM, 1, 1),
        illustration: { top: '17%', left: '7.5%', width: '87%', height: '38%' },
      },
      'trait',
      0,
      -1,
    ),
    'name',
    0,
    -1,
  ),
  // 薬: +1/-1 シフト + せつめい 0/+1 + 名前 -2/+1 + ステータス +0/+1 + イラストの左端を2%延長
  medicine: (() => {
    const base = nudgeBox(
      nudgeBox(
        nudgeBox(shift(STAT_LAYOUT_VBM, 1, -1), 'description', 0, 1),
        'name',
        -2,
        1,
      ),
      'stats',
      0,
      1,
    );
    const ill = base.illustration;
    return {
      ...base,
      illustration: {
        ...ill,
        left: `${parseFloat(ill.left) - 2}%`,
        width: `${parseFloat(ill.width) + 2}%`,
      },
    };
  })(),
  // サポート: 名前 -2/+1、せつめい +2/-10、イラストを下に伸ばす（height 36% → 44%）
  support: {
    ...nudgeBox(nudgeBox(STAT_LAYOUT_VBM, 'name', -2, 1), 'description', 2, -10),
    illustration: { top: '18%', left: '9%', width: '83%', height: '37.5%' },
  },
};

export type CardType = 'virus' | 'bacteria' | 'medicine' | 'support';

export interface BaseCard {
  id: string;
  type: CardType;
  name: string;
  description: string;
  illustrationImage: string | null;
  illustrationScale?: number; // 1.0 = 100%（デフォルト）。1.0〜3.0 程度を想定
  createdAt: number;
  updatedAt: number;
}

export interface VirusCard extends BaseCard {
  type: 'virus';
  trait: string;
  psychicEffect: number;
  nerveBlock: number;
  analgesic: number;
  antiviral: number;
}

export interface BacteriaCard extends BaseCard {
  type: 'bacteria';
  trait: string;
  psychicEffect: number;
  nerveBlock: number;
  analgesic: number;
  antibacterial: number;
}

export interface MedicineCard extends BaseCard {
  type: 'medicine';
  trait: string;
  psychicEffect: number;
  nerveBlock: number;
  analgesic: number;
  effectType: 'antiviral' | 'antibacterial';
  effectValue: number;
}

export interface SupportCard extends BaseCard {
  type: 'support';
}

export type CardData = VirusCard | BacteriaCard | MedicineCard | SupportCard;

export const CARD_TYPE_LABELS: Record<CardType, string> = {
  virus: 'ウイルス',
  bacteria: '細菌',
  medicine: '薬',
  support: 'サポート',
};

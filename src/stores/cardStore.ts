import { create } from 'zustand';
import type { CardData } from '../types/card';
import { loadCards, saveCards } from '../utils/storage';

interface CardStoreState {
  cards: CardData[];
  saveError: string | null;
  addCard: (card: CardData) => void;
  updateCard: (card: CardData) => void;
  deleteCard: (id: string) => void;
  clearSaveError: () => void;
}

const persist = (cards: CardData[], set: (s: Partial<CardStoreState>) => void) => {
  const result = saveCards(cards);
  if (!result.ok) {
    set({ saveError: result.error });
  }
};

export const useCardStore = create<CardStoreState>((set, get) => ({
  cards: loadCards(),
  saveError: null,
  addCard: (card) => {
    const cards = [...get().cards, card];
    set({ cards });
    persist(cards, set);
  },
  updateCard: (card) => {
    const cards = get().cards.map((c) => (c.id === card.id ? card : c));
    set({ cards });
    persist(cards, set);
  },
  deleteCard: (id) => {
    const cards = get().cards.filter((c) => c.id !== id);
    set({ cards });
    persist(cards, set);
  },
  clearSaveError: () => set({ saveError: null }),
}));

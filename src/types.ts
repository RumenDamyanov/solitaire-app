export type Rank =
  | 'Ace'
  | 'Two'
  | 'Three'
  | 'Four'
  | 'Five'
  | 'Six'
  | 'Seven'
  | 'Eight'
  | 'Nine'
  | 'Ten'
  | 'Jack'
  | 'Queen'
  | 'King';

export type Suit = 'Clubs' | 'Diamonds' | 'Hearts' | 'Spades';

export type Zone = 'Tableau' | 'Foundation' | 'Stock' | 'Waste';

export interface Card {
  rank: Rank;
  suit: Suit;
}

export interface CardSlot {
  card: Card;
  faceUp: boolean;
}

export interface GameState {
  tableau: CardSlot[][];
  foundations: CardSlot[][];
  stock: CardSlot[];
  waste: CardSlot[];
}

export interface Place {
  zone: Zone;
  index: number;
}

export interface Selection {
  zone: Zone;
  index: number;
  count: number;
}

export type Click =
  | { kind: 'stock' }
  | { kind: 'card'; zone: 'Tableau' | 'Foundation' | 'Waste'; index: number; cardIndex: number }
  | { kind: 'empty'; zone: 'Tableau' | 'Foundation' | 'Waste'; index: number };

export type Intent =
  | { type: 'draw' }
  | { type: 'recycle' }
  | { type: 'none' }
  | { type: 'select'; selection: Selection }
  | { type: 'clear' }
  | { type: 'move'; from: Place; to: Place; count: number };

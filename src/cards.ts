import type { Card, Rank, Suit } from '@/types';

const RANK_FILE: Record<Rank, string> = {
  Ace: 'a',
  Two: '2',
  Three: '3',
  Four: '4',
  Five: '5',
  Six: '6',
  Seven: '7',
  Eight: '8',
  Nine: '9',
  Ten: '10',
  Jack: 'j',
  Queen: 'q',
  King: 'k',
};

const SUIT_FILE: Record<Suit, string> = {
  Clubs: 'clubs',
  Diamonds: 'diamonds',
  Hearts: 'hearts',
  Spades: 'spades',
};

const RANK_NAME: Record<Rank, string> = {
  Ace: 'ace',
  Two: 'two',
  Three: 'three',
  Four: 'four',
  Five: 'five',
  Six: 'six',
  Seven: 'seven',
  Eight: 'eight',
  Nine: 'nine',
  Ten: 'ten',
  Jack: 'jack',
  Queen: 'queen',
  King: 'king',
};

const SUIT_NAME: Record<Suit, string> = {
  Clubs: 'clubs',
  Diamonds: 'diamonds',
  Hearts: 'hearts',
  Spades: 'spades',
};

export const BACK_SRC = '/assets/cards/back.svg';

export function cardSrc(card: Card): string {
  return `/assets/cards/${SUIT_FILE[card.suit]}_${RANK_FILE[card.rank]}.svg`;
}

export function cardLabel(card: Card): string {
  return `${RANK_NAME[card.rank]} of ${SUIT_NAME[card.suit]}`;
}

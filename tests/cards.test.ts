import { cardSrc } from '@/cards';
import type { Card } from '@/types';

const ranks = [
  ['Ace', 'a'],
  ['Two', '2'],
  ['Ten', '10'],
  ['Jack', 'j'],
  ['Queen', 'q'],
  ['King', 'k'],
] as const;

test('card faces point at the shipped svg files', () => {
  const card = { rank: 'Ace', suit: 'Hearts' } satisfies Card;
  expect(cardSrc(card)).toBe('/assets/cards/hearts_a.svg');
  for (const [rank, file] of ranks) {
    expect(cardSrc({ rank, suit: 'Spades' })).toBe(`/assets/cards/spades_${file}.svg`);
  }
});

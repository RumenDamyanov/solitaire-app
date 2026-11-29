import { decide, isWon } from '@/play';
import type { CardSlot, GameState } from '@/types';

function up(rank: CardSlot['card']['rank'], suit: CardSlot['card']['suit']): CardSlot {
  return { card: { rank, suit }, faceUp: true };
}

function down(rank: CardSlot['card']['rank'], suit: CardSlot['card']['suit']): CardSlot {
  return { card: { rank, suit }, faceUp: false };
}

function emptyState(): GameState {
  return {
    tableau: [[], [], [], [], [], [], []],
    foundations: [[], [], [], []],
    stock: [],
    waste: [],
  };
}

test('the stock draws, then recycles when it is empty', () => {
  const state = emptyState();
  state.stock = [down('King', 'Spades')];
  expect(decide(state, null, { kind: 'stock' })).toEqual({ type: 'draw' });
  state.stock = [];
  state.waste = [up('Ace', 'Hearts')];
  expect(decide(state, null, { kind: 'stock' })).toEqual({ type: 'recycle' });
  state.waste = [];
  expect(decide(state, null, { kind: 'stock' })).toEqual({ type: 'none' });
});

test('a face-up card selects, and the same click clears it', () => {
  const state = emptyState();
  state.tableau[0] = [down('Five', 'Clubs'), up('King', 'Spades'), up('Queen', 'Hearts')];
  const select = decide(state, null, { kind: 'card', zone: 'Tableau', index: 0, cardIndex: 1 });
  expect(select).toEqual({ type: 'select', selection: { zone: 'Tableau', index: 0, count: 2 } });
  expect(decide(state, null, { kind: 'card', zone: 'Tableau', index: 0, cardIndex: 0 })).toEqual({ type: 'none' });
  if (select.type !== 'select') {
    throw new Error('expected a selection');
  }
  expect(decide(state, select.selection, { kind: 'card', zone: 'Tableau', index: 0, cardIndex: 1 })).toEqual({
    type: 'clear',
  });
});

test('a second pile becomes a move, including an empty column', () => {
  const state = emptyState();
  state.tableau[0] = [up('King', 'Spades')];
  state.tableau[1] = [up('Queen', 'Hearts')];
  const selection = { zone: 'Tableau' as const, index: 0, count: 1 };
  expect(decide(state, selection, { kind: 'card', zone: 'Tableau', index: 1, cardIndex: 0 })).toEqual({
    type: 'move',
    from: { zone: 'Tableau', index: 0 },
    to: { zone: 'Tableau', index: 1 },
    count: 1,
  });
  expect(decide(state, selection, { kind: 'empty', zone: 'Tableau', index: 3 })).toEqual({
    type: 'move',
    from: { zone: 'Tableau', index: 0 },
    to: { zone: 'Tableau', index: 3 },
    count: 1,
  });
});

test('a win is every foundation full and every other pile empty', () => {
  const state = emptyState();
  expect(isWon(state)).toBe(false);
  state.foundations = [Array.from({ length: 13 }, () => up('Ace', 'Hearts'))];
  while (state.foundations.length < 4) {
    state.foundations.push(Array.from({ length: 13 }, () => up('Ace', 'Spades')));
  }
  expect(isWon(state)).toBe(true);
  state.waste = [up('Ace', 'Clubs')];
  expect(isWon(state)).toBe(false);
});

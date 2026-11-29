import { fireEvent, render, screen } from '@testing-library/react';
import { Board } from '@/components/Board';
import type { GameState } from '@/types';

function state(): GameState {
  return {
    tableau: [[{ card: { rank: 'Ace', suit: 'Hearts' }, faceUp: true }], [], [], [], [], [], []],
    foundations: [[], [], [], []],
    stock: [{ card: { rank: 'King', suit: 'Spades' }, faceUp: false }],
    waste: [],
  };
}

test('the board shows card faces, the stock count, and an empty slot', () => {
  const onClick = jest.fn();
  render(
    <Board state={state()} selection={null} message={null} won={false} onClick={onClick} onDropCards={jest.fn()} />,
  );

  expect(screen.getByRole('button', { name: 'ace of hearts' }).querySelector('img')).toHaveAttribute(
    'src',
    '/assets/cards/hearts_a.svg',
  );
  expect(screen.getByRole('button', { name: 'Draw, 1 card in the stock' }).querySelector('img')).toHaveAttribute(
    'src',
    '/assets/cards/back.svg',
  );
  expect(screen.getByRole('button', { name: 'Empty foundation 1' })).toBeInTheDocument();
  expect(screen.getByLabelText('Empty waste')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'ace of hearts' }));
  expect(onClick).toHaveBeenCalledWith({ kind: 'card', zone: 'Tableau', index: 0, cardIndex: 0 });
});

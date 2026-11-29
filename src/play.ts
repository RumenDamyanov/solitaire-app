import type { Click, GameState, Intent, Selection } from '@/types';

export function isWon(state: GameState): boolean {
  return (
    state.foundations.every((pile) => pile.length === 13) &&
    state.tableau.every((column) => column.length === 0) &&
    state.stock.length === 0 &&
    state.waste.length === 0
  );
}

export function decide(state: GameState, selection: Selection | null, click: Click): Intent {
  if (click.kind === 'stock') {
    if (state.stock.length > 0) {
      return { type: 'draw' };
    }
    if (state.waste.length > 0) {
      return { type: 'recycle' };
    }
    return { type: 'none' };
  }

  if (click.kind === 'empty') {
    if (!selection || click.zone === 'Waste') {
      return { type: 'none' };
    }
    return {
      type: 'move',
      from: { zone: selection.zone, index: selection.index },
      to: { zone: click.zone, index: click.index },
      count: selection.count,
    };
  }

  const pile =
    click.zone === 'Tableau'
      ? state.tableau[click.index]
      : click.zone === 'Foundation'
        ? state.foundations[click.index]
        : state.waste;
  const slot = pile?.[click.cardIndex];
  if (!slot?.faceUp) {
    return { type: 'none' };
  }
  if (click.zone !== 'Tableau' && click.cardIndex !== pile.length - 1) {
    return { type: 'none' };
  }

  const count = pile.length - click.cardIndex;
  const samePile = selection?.zone === click.zone && selection.index === click.index;
  if (samePile && selection.count === count) {
    return { type: 'clear' };
  }
  if (!selection || samePile) {
    return { type: 'select', selection: { zone: click.zone, index: click.index, count } };
  }
  return {
    type: 'move',
    from: { zone: selection.zone, index: selection.index },
    to: { zone: click.zone, index: click.index },
    count: selection.count,
  };
}

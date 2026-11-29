import { useRef, type DragEvent } from 'react';
import type { CardSlot, Click, GameState, Selection, Zone } from '@/types';
import { BACK_SRC, cardLabel, cardSrc } from '@/cards';

interface BoardProps {
  state: GameState;
  selection: Selection | null;
  message: string | null;
  won: boolean;
  onClick: (click: Click) => void;
  onDropCards: (zone: 'Tableau' | 'Foundation', index: number, selection: Selection) => void;
}

export function Board({ state, selection, message, won, onClick, onDropCards }: BoardProps) {
  return (
    <div className="table">
      <p className="status" role="status">
        {won ? 'You won.' : message}
      </p>
      <div className="top-row">
        <Stock state={state} onClick={onClick} />
        <Waste state={state} selection={selection} onClick={onClick} />
        <div className="spacer" />
        {state.foundations.map((pile, index) => (
          <Foundation
            key={`foundation-${index}`}
            index={index}
            pile={pile}
            selection={selection}
            onClick={onClick}
            onDropCards={onDropCards}
          />
        ))}
      </div>
      <div className="tableau">
        {state.tableau.map((pile, index) => (
          <Column
            key={`column-${index}`}
            index={index}
            pile={pile}
            selection={selection}
            onClick={onClick}
            onDropCards={onDropCards}
          />
        ))}
      </div>
    </div>
  );
}

function Stock({ state, onClick }: { state: GameState; onClick: (click: Click) => void }) {
  const label =
    state.stock.length > 0
      ? `Draw, ${state.stock.length} ${state.stock.length === 1 ? 'card' : 'cards'} in the stock`
      : state.waste.length > 0
        ? 'Recycle the waste'
        : 'Stock is empty';
  return (
    <button type="button" className="slot stock" aria-label={label} onClick={() => onClick({ kind: 'stock' })}>
      {state.stock.length > 0 ? <img src={BACK_SRC} alt="" /> : null}
      <span>{state.stock.length}</span>
    </button>
  );
}

function Waste({
  state,
  selection,
  onClick,
}: {
  state: GameState;
  selection: Selection | null;
  onClick: (click: Click) => void;
}) {
  const top = state.waste[state.waste.length - 1];
  if (!top) {
    return <div className="slot" aria-label="Empty waste" />;
  }
  return (
    <CardView
      slot={top}
      selected={covers(selection, 'Waste', 0, 1)}
      payload={{ zone: 'Waste', index: 0, count: 1 }}
      onClick={() => onClick({ kind: 'card', zone: 'Waste', index: 0, cardIndex: state.waste.length - 1 })}
    />
  );
}

function Foundation({
  index,
  pile,
  selection,
  onClick,
  onDropCards,
}: {
  index: number;
  pile: CardSlot[];
  selection: Selection | null;
  onClick: (click: Click) => void;
  onDropCards: BoardProps['onDropCards'];
}) {
  const top = pile[pile.length - 1];
  return (
    <div
      className="foundation"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => dropOn(event, 'Foundation', index, onDropCards)}
    >
      {top ? (
        <CardView
          slot={top}
          selected={covers(selection, 'Foundation', index, 1)}
          payload={{ zone: 'Foundation', index, count: 1 }}
          onClick={() => onClick({ kind: 'card', zone: 'Foundation', index, cardIndex: pile.length - 1 })}
        />
      ) : (
        <button
          type="button"
          className="slot"
          aria-label={`Empty foundation ${index + 1}`}
          onClick={() => onClick({ kind: 'empty', zone: 'Foundation', index })}
        />
      )}
    </div>
  );
}

function Column({
  index,
  pile,
  selection,
  onClick,
  onDropCards,
}: {
  index: number;
  pile: CardSlot[];
  selection: Selection | null;
  onClick: (click: Click) => void;
  onDropCards: BoardProps['onDropCards'];
}) {
  return (
    <div
      className="column"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => dropOn(event, 'Tableau', index, onDropCards)}
    >
      {pile.length === 0 ? (
        <button
          type="button"
          className="slot"
          aria-label={`Empty column ${index + 1}`}
          onClick={() => onClick({ kind: 'empty', zone: 'Tableau', index })}
        />
      ) : (
        pile.map((slot, offset) => {
          const count = pile.length - offset;
          return (
            <CardView
              key={`${slot.card.suit}-${slot.card.rank}-${offset}`}
              slot={slot}
              selected={slot.faceUp && covers(selection, 'Tableau', index, count)}
              payload={{ zone: 'Tableau', index, count }}
              onClick={() => onClick({ kind: 'card', zone: 'Tableau', index, cardIndex: offset })}
            />
          );
        })
      )}
    </div>
  );
}

function CardView({
  slot,
  selected,
  payload,
  onClick,
}: {
  slot: CardSlot;
  selected: boolean;
  payload: Selection;
  onClick: () => void;
}) {
  const skipClick = useRef(false);
  return (
    <button
      type="button"
      className={selected ? 'card selected' : 'card'}
      aria-label={slot.faceUp ? cardLabel(slot.card) : 'Face-down card'}
      aria-pressed={selected}
      draggable={slot.faceUp}
      onClick={() => {
        if (skipClick.current) {
          skipClick.current = false;
          return;
        }
        onClick();
      }}
      onDragStart={(event) => {
        skipClick.current = true;
        event.dataTransfer.setData('application/json', JSON.stringify(payload));
        event.dataTransfer.effectAllowed = 'move';
      }}
    >
      <img src={slot.faceUp ? cardSrc(slot.card) : BACK_SRC} alt="" />
    </button>
  );
}

function dropOn(
  event: DragEvent<HTMLDivElement>,
  zone: 'Tableau' | 'Foundation',
  index: number,
  onDropCards: BoardProps['onDropCards'],
) {
  event.preventDefault();
  const raw = event.dataTransfer.getData('application/json');
  if (!raw) {
    return;
  }
  try {
    onDropCards(zone, index, JSON.parse(raw) as Selection);
  } catch {
    // A drop from outside the board is not a card.
  }
}

function covers(selection: Selection | null, zone: Zone, index: number, count: number): boolean {
  return selection?.zone === zone && selection.index === index && count <= selection.count;
}

import { useEffect, useState } from 'react';
import { Board } from '@/components/Board';
import { draw, moveCards, newGame, recycle, redo, undo } from '@/engine';
import { decide, isWon } from '@/play';
import type { Click, GameState, Intent, Selection } from '@/types';

export default function App() {
  const [seed, setSeed] = useState('1');
  const [state, setState] = useState<GameState | null>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    newGame(1)
      .then((dealt) => {
        if (!cancelled) {
          setState(dealt);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setMessage(readError(error));
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function deal(nextSeed: number) {
    setSeed(String(nextSeed));
    setSelection(null);
    setMessage(null);
    setState(await newGame(nextSeed));
  }

  async function play(intent: Intent, previous: Selection | null) {
    try {
      if (intent.type === 'draw') {
        setState(await draw());
      } else if (intent.type === 'recycle') {
        setState(await recycle());
      } else if (intent.type === 'move') {
        setState(await moveCards(intent.from, intent.to, intent.count));
      }
      setMessage(null);
    } catch (error: unknown) {
      setSelection(previous);
      setMessage(readError(error));
    }
  }

  function onClick(click: Click) {
    if (!state) {
      return;
    }
    const intent = decide(state, selection, click);
    if (intent.type === 'select') {
      setSelection(intent.selection);
      setMessage(null);
      return;
    }
    if (intent.type === 'clear') {
      setSelection(null);
      return;
    }
    if (intent.type === 'none') {
      return;
    }
    const previous = selection;
    setSelection(null);
    void play(intent, previous);
  }

  function onHistory(action: () => Promise<GameState>) {
    setSelection(null);
    void action()
      .then((next) => {
        setState(next);
        setMessage(null);
      })
      .catch((error: unknown) => setMessage(readError(error)));
  }

  return (
    <main>
      <header className="toolbar">
        <label>
          Seed
          <input value={seed} inputMode="numeric" onChange={(event) => setSeed(event.target.value)} />
        </label>
        <button type="button" onClick={() => void deal(Number(seed)).catch(showError(setMessage))}>
          Deal
        </button>
        <button
          type="button"
          onClick={() => {
            const next = Math.floor(Math.random() * 1_000_000_000);
            void deal(next).catch(showError(setMessage));
          }}
        >
          New game
        </button>
        <button type="button" disabled={!state} onClick={() => onHistory(undo)}>
          Undo
        </button>
        <button type="button" disabled={!state} onClick={() => onHistory(redo)}>
          Redo
        </button>
        <a href="https://github.com/RumenDamyanov/solitaire-app">Source</a>
      </header>
      {state ? (
        <Board
          state={state}
          selection={selection}
          message={message}
          won={isWon(state)}
          onClick={onClick}
          onDropCards={(zone, index, payload) => {
            const previous = selection;
            setSelection(null);
            void play(
              {
                type: 'move',
                from: { zone: payload.zone, index: payload.index },
                to: { zone, index },
                count: payload.count,
              },
              previous,
            );
          }}
        />
      ) : (
        <p className="status">{message ?? 'Dealing…'}</p>
      )}
    </main>
  );
}

function showError(setMessage: (message: string) => void) {
  return (error: unknown) => setMessage(readError(error));
}

function readError(error: unknown): string {
  if (typeof error === 'string') {
    return error;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'The action could not be played.';
}

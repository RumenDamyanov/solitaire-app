import { invoke } from '@tauri-apps/api/core';
import type { GameState, Place } from '@/types';

export function newGame(seed: number): Promise<GameState> {
  return invoke<GameState>('new_game', { seed });
}

export function draw(): Promise<GameState> {
  return invoke<GameState>('draw');
}

export function recycle(): Promise<GameState> {
  return invoke<GameState>('recycle');
}

export function undo(): Promise<GameState> {
  return invoke<GameState>('undo');
}

export function redo(): Promise<GameState> {
  return invoke<GameState>('redo');
}

export function moveCards(from: Place, to: Place, count: number): Promise<GameState> {
  return invoke<GameState>('move_cards', { from, to, count });
}

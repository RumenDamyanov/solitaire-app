mod table;

use std::sync::Mutex;

use rumenx_solitaire::{GameState, Place};
use table::Table;
use tauri::State;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(Mutex::new(Table::default()))
        .invoke_handler(tauri::generate_handler![
            new_game, state, move_cards, draw, recycle, undo, redo
        ])
        .run(tauri::generate_context!())
        .expect("error while running solitaire-app");
}

type TableStore = Mutex<Table>;

fn lock<'a>(table: &'a State<'a, TableStore>) -> Result<std::sync::MutexGuard<'a, Table>, String> {
    table.lock().map_err(|error| error.to_string())
}

#[tauri::command]
fn new_game(table: State<'_, TableStore>, seed: u64) -> Result<GameState, String> {
    Ok(lock(&table)?.new_game(seed))
}

#[tauri::command]
fn state(table: State<'_, TableStore>) -> Result<GameState, String> {
    lock(&table)?.state()
}

#[tauri::command]
fn move_cards(
    table: State<'_, TableStore>,
    from: Place,
    to: Place,
    count: usize,
) -> Result<GameState, String> {
    lock(&table)?.move_cards(from, to, count)
}

#[tauri::command]
fn draw(table: State<'_, TableStore>) -> Result<GameState, String> {
    lock(&table)?.draw()
}

#[tauri::command]
fn recycle(table: State<'_, TableStore>) -> Result<GameState, String> {
    lock(&table)?.recycle()
}

#[tauri::command]
fn undo(table: State<'_, TableStore>) -> Result<GameState, String> {
    lock(&table)?.undo()
}

#[tauri::command]
fn redo(table: State<'_, TableStore>) -> Result<GameState, String> {
    lock(&table)?.redo()
}

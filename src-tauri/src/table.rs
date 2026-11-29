use rumenx_solitaire::{Game, GameState, Place};

/// The one Klondike game open in the window.
#[derive(Default)]
pub struct Table {
    game: Option<Game>,
}

impl Table {
    pub fn new_game(&mut self, seed: u64) -> GameState {
        let game = Game::deal(seed);
        let state = game.state();
        self.game = Some(game);
        state
    }

    pub fn state(&self) -> Result<GameState, String> {
        self.game().map(Game::state)
    }

    pub fn move_cards(
        &mut self,
        from: Place,
        to: Place,
        count: usize,
    ) -> Result<GameState, String> {
        let game = self.game_mut()?;
        game.move_cards(from, to, count)
            .map_err(|error| error.to_string())?;
        Ok(game.state())
    }

    pub fn draw(&mut self) -> Result<GameState, String> {
        let game = self.game_mut()?;
        game.draw().map_err(|error| error.to_string())?;
        Ok(game.state())
    }

    pub fn recycle(&mut self) -> Result<GameState, String> {
        let game = self.game_mut()?;
        game.recycle().map_err(|error| error.to_string())?;
        Ok(game.state())
    }

    pub fn undo(&mut self) -> Result<GameState, String> {
        let game = self.game_mut()?;
        game.undo().map_err(|error| error.to_string())?;
        Ok(game.state())
    }

    pub fn redo(&mut self) -> Result<GameState, String> {
        let game = self.game_mut()?;
        game.redo().map_err(|error| error.to_string())?;
        Ok(game.state())
    }

    fn game(&self) -> Result<&Game, String> {
        self.game
            .as_ref()
            .ok_or_else(|| "Deal a game first.".to_string())
    }

    fn game_mut(&mut self) -> Result<&mut Game, String> {
        self.game
            .as_mut()
            .ok_or_else(|| "Deal a game first.".to_string())
    }
}

#[cfg(test)]
mod tests {
    use super::Table;
    use rumenx_solitaire::{Place, Zone};

    fn place(zone: Zone, index: usize) -> Place {
        Place { zone, index }
    }

    #[test]
    fn new_game_deals_the_same_seed_twice() {
        let mut first = Table::default();
        let mut second = Table::default();
        let left = first.new_game(7);
        let right = second.new_game(7);
        assert_eq!(left, right);
        assert_eq!(left.stock.len(), 24);
        assert!(left.waste.is_empty());
        assert_eq!(left.tableau.iter().map(Vec::len).sum::<usize>(), 28);
        assert!(!first.state().unwrap().stock.is_empty());
    }

    #[test]
    fn draw_undo_and_redo_restore_the_stock() {
        let mut table = Table::default();
        table.new_game(7);
        table.draw().unwrap();
        assert_eq!(table.state().unwrap().stock.len(), 23);
        assert_eq!(table.state().unwrap().waste.len(), 1);
        table.undo().unwrap();
        assert_eq!(table.state().unwrap().stock.len(), 24);
        assert!(table.state().unwrap().waste.is_empty());
        table.redo().unwrap();
        assert_eq!(table.state().unwrap().waste.len(), 1);
    }

    #[test]
    fn an_illegal_move_keeps_the_deal() {
        let mut table = Table::default();
        let dealt = table.new_game(7);
        let error = table
            .move_cards(place(Zone::Stock, 0), place(Zone::Tableau, 0), 1)
            .unwrap_err();
        assert_eq!(error, "that move is not legal");
        assert_eq!(table.state().unwrap(), dealt);
        assert_eq!(table.undo().unwrap_err(), "nothing to undo");
    }

    #[test]
    fn recycle_turns_an_empty_stock_back_into_cards() {
        let mut table = Table::default();
        table.new_game(4);
        for _ in 0..24 {
            table.draw().unwrap();
        }
        assert!(table.state().unwrap().stock.is_empty());
        table.recycle().unwrap();
        let state = table.state().unwrap();
        assert_eq!(state.stock.len(), 24);
        assert!(state.waste.is_empty());
        table.undo().unwrap();
        assert!(table.state().unwrap().stock.is_empty());
    }
}

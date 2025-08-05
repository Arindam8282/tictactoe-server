import { v4 as uuidv4 } from 'uuid';

type Player = 'x' | 'o';
type Cell = Player | null;

export interface Game {
  id: string;
  board: Cell[][];
  currentPlayer: Player;
  winner: Player | null;
}

export class GameService {
  private games: Map<string, Game> = new Map();

  createGame(): Game {
    const id = uuidv4();
    const game: Game = {
      id,
      board: Array(3).fill(null).map(() => Array(3).fill(null)),
      currentPlayer: 'o',
      winner: null,
    };
    this.games.set(id, game);
    return game;
  }

  getGame(id: string): Game | undefined {
    return this.games.get(id);
  }

  // Add move handling, winner checking, etc.
}

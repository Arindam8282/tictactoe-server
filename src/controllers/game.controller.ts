import { Request, Response } from 'express';
import { GameService } from '../services/game.service';

const gameService = new GameService();

export const createGame = (req: Request, res: Response) => {
  const game = gameService.createGame();
  res.status(201).json(game);
};

export const getGame = (req: Request, res: Response) => {
  const game = gameService.getGame(req.params.id);
  if (!game) return res.status(404).json({ error: 'Game not found' });
  res.json(game);
};

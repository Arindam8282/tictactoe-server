import { Router } from 'express';
import { createGame, getGame } from '../controllers/game.controller';

const router = Router();

router.post('/', createGame);
router.get('/:id', getGame);

export default router;

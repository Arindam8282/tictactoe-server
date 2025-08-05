"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGame = exports.createGame = void 0;
const game_service_1 = require("../services/game.service");
const gameService = new game_service_1.GameService();
const createGame = (req, res) => {
    const game = gameService.createGame();
    res.status(201).json(game);
};
exports.createGame = createGame;
const getGame = (req, res) => {
    const game = gameService.getGame(req.params.id);
    if (!game)
        return res.status(404).json({ error: 'Game not found' });
    res.json(game);
};
exports.getGame = getGame;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameService = void 0;
const uuid_1 = require("uuid");
class GameService {
    constructor() {
        this.games = new Map();
        // Add move handling, winner checking, etc.
    }
    createGame() {
        const id = (0, uuid_1.v4)();
        const game = {
            id,
            board: Array(3).fill(null).map(() => Array(3).fill(null)),
            currentPlayer: 'o',
            winner: null,
        };
        this.games.set(id, game);
        return game;
    }
    getGame(id) {
        return this.games.get(id);
    }
}
exports.GameService = GameService;

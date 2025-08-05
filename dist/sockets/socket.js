"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSocket = void 0;
const contants_1 = require("../config/contants");
const game_service_1 = require("../services/game.service");
const socketToRoomMap = new Map();
const gameService = new game_service_1.GameService();
const setupSocket = (io) => {
    io.on("connection", (socket) => {
        console.log(`Client connected: ${socket.id}`);
        socket.on("findGame", (_a) => __awaiter(void 0, [_a], void 0, function* ({ player }) {
            var _b;
            const rooms = io.sockets.adapter.rooms;
            const sids = io.sockets.adapter.sids;
            const customRooms = [];
            for (const [roomName, roomSockets] of rooms) {
                // If this roomName is NOT a socket.id, then it's a custom room
                if (!sids.has(roomName)) {
                    customRooms.push({
                        roomName,
                        participants: Array.from(roomSockets),
                    });
                }
            }
            let game = yield gameService.createGame();
            for (const room of customRooms) {
                if (room.participants.length === 1) {
                    game.currentPlayer = ((_b = socketToRoomMap.get(room.participants[0])) === null || _b === void 0 ? void 0 : _b.player) === "x" ? "o" : "x";
                    game.id = room.roomName;
                    break;
                }
            }
            io.to(socket.id).emit("gameFound", { game });
            console.log("rooms", customRooms);
            // io.to(socket.id).emit("gameFound", {});
        }));
        socket.on("joinGame", (_a) => __awaiter(void 0, [_a], void 0, function* ({ gameId, player }) {
            const socketsInRoom = yield io.in(gameId).fetchSockets();
            const numberOfClients = socketsInRoom.length;
            if (numberOfClients < contants_1.totalPlayersCount) {
                socket.join(gameId);
                socketToRoomMap.set(socket.id, { gameId, player });
                console.log(`Number of clients in room ${gameId}: ${numberOfClients + 1}`);
                // socket.broadcast.to(gameId).emit('playerJoined', { player,numberOfClients });
                io.to(gameId).emit("playerJoined", {
                    player,
                    numberOfClients: numberOfClients + 1,
                    totalPlayersCount: contants_1.totalPlayersCount,
                });
            }
        }));
        socket.on("makeMove", ({ gameId, newBoard, player }) => {
            // Validate and update game state here
            socket.broadcast.to(gameId).emit("moveMade", { newBoard, player });
            // io.to(gameId).emit('moveMade', { newBoard, player });
        });
        socket.on("leaveGame", (_a) => __awaiter(void 0, [_a], void 0, function* ({ gameId, player }) {
            // Validate and update game state here
            const info = socketToRoomMap.get(socket.id);
            if (info) {
                const { gameId, player } = info;
                // Remove from map
                socketToRoomMap.delete(socket.id);
                socket.leave(gameId);
                console.log(`Client disconnected: ${socket.id} from room ${gameId}`);
                const socketsInRoom = yield io.in(gameId).fetchSockets();
                console.log(`Players left in room ${gameId}: ${socketsInRoom.length}`);
                io.to(gameId).emit("playerLeft", {
                    player,
                    socketId: socket.id,
                    numberOfClients: socketsInRoom.length + 1,
                });
            }
            else {
                console.log(`Client disconnected: ${socket.id}, no game info found.`);
            } // io.to(gameId).emit('moveMade', { newBoard, player });
        }));
        socket.on("disconnect", () => __awaiter(void 0, void 0, void 0, function* () {
            console.log(`Client disconnected: ${socket.id}`);
            const info = socketToRoomMap.get(socket.id);
            if (info) {
                const { gameId, player } = info;
                // Remove from map
                socketToRoomMap.delete(socket.id);
                socket.leave(gameId);
                console.log(`Client disconnected: ${socket.id} from room ${gameId}`);
                const socketsInRoom = yield io.in(gameId).fetchSockets();
                console.log(`Players left in room ${gameId}: ${socketsInRoom.length}`);
                io.to(gameId).emit("playerLeft", {
                    player,
                    socketId: socket.id,
                    numberOfClients: socketsInRoom.length + 1,
                });
            }
            else {
                console.log(`Client disconnected: ${socket.id}, no game info found.`);
            }
        }));
    });
};
exports.setupSocket = setupSocket;

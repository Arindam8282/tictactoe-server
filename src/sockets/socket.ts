import { Server, Socket } from "socket.io";
import { totalPlayersCount } from "../config/contants";
import { Game, GameService } from "../services/game.service";

const socketToRoomMap = new Map<string, { gameId: string; player: string }>();
const gameService = new GameService();

export const setupSocket = (io: Server) => {
  io.on("connection", (socket: Socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on("findGame", async ({ player }) => {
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
      let game: Game = await gameService.createGame();
      for (const room of customRooms) {
        if (room.participants.length === 1) {
          game.currentPlayer = socketToRoomMap.get(room.participants[0])?.player=== "x"?"o":"x";
          game.id = room.roomName;
          break;
        }
      }
      io.to(socket.id).emit("gameFound", { game });
      console.log("rooms", customRooms);

      // io.to(socket.id).emit("gameFound", {});
    });
    socket.on("joinGame", async ({ gameId, player }) => {
      const socketsInRoom = await io.in(gameId).fetchSockets();
      const numberOfClients = socketsInRoom.length;
      if (numberOfClients < totalPlayersCount) {
        socket.join(gameId);
        socketToRoomMap.set(socket.id, { gameId, player });
        console.log(
          `Number of clients in room ${gameId}: ${numberOfClients + 1}`
        );
        // socket.broadcast.to(gameId).emit('playerJoined', { player,numberOfClients });
        io.to(gameId).emit("playerJoined", {
          player,
          numberOfClients: numberOfClients + 1,
          totalPlayersCount,
        });
      }
    });

    socket.on("makeMove", ({ gameId, newBoard, player }) => {
      // Validate and update game state here
      socket.broadcast.to(gameId).emit("moveMade", { newBoard, player });
      // io.to(gameId).emit('moveMade', { newBoard, player });
    });

    socket.on("leaveGame", async ({ gameId, player }) => {
      // Validate and update game state here
      const info = socketToRoomMap.get(socket.id);
      if (info) {
        const { gameId, player } = info;

        // Remove from map
        socketToRoomMap.delete(socket.id);
        socket.leave(gameId);
        console.log(`Client disconnected: ${socket.id} from room ${gameId}`);

        const socketsInRoom = await io.in(gameId).fetchSockets();
        console.log(`Players left in room ${gameId}: ${socketsInRoom.length}`);
        io.to(gameId).emit("playerLeft", {
          player,
          socketId: socket.id,
          numberOfClients: socketsInRoom.length + 1,
        });
      } else {
        console.log(`Client disconnected: ${socket.id}, no game info found.`);
      } // io.to(gameId).emit('moveMade', { newBoard, player });
    });

    socket.on("disconnect", async () => {
      console.log(`Client disconnected: ${socket.id}`);
      const info = socketToRoomMap.get(socket.id);
      if (info) {
        const { gameId, player } = info;

        // Remove from map
        socketToRoomMap.delete(socket.id);
        socket.leave(gameId);
        console.log(`Client disconnected: ${socket.id} from room ${gameId}`);

        const socketsInRoom = await io.in(gameId).fetchSockets();
        console.log(`Players left in room ${gameId}: ${socketsInRoom.length}`);
        io.to(gameId).emit("playerLeft", {
          player,
          socketId: socket.id,
          numberOfClients: socketsInRoom.length + 1,
        });
      } else {
        console.log(`Client disconnected: ${socket.id}, no game info found.`);
      }
    });
  });
};

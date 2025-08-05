import { createServer } from 'http';
import { Server } from 'socket.io';
import app from './app';
import { setupSocket } from './sockets/socket';

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
  }
});

setupSocket(io); // socket logic here

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

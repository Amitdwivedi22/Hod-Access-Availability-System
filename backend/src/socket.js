import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "./models/User.js";

export const initializeSocket = (server) => {
  const allowedOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
    : ["http://localhost:5173", "http://localhost:5174"];

  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      credentials: true,
    },
    transports: ["polling", "websocket"],
    allowEIO3: true
  });

  // JWT Middleware for Socket.IO
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.cookie?.split('token=')[1]?.split(';')[0];

      if (!token) {
        return next(new Error("Authentication error: Token missing"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");

      if (!user) {
        return next(new Error("Authentication error: User not found"));
      }

      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const { _id, role } = socket.user;
    console.log(`User connected: ${socket.user.name} (${role}) - ${socket.id}`);

    // Assign user to their own private room
    socket.join(_id.toString());

    // Assign user to role-based room
    socket.join(role);

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });

  // Attach io instance to global so controllers can emit
  global.io = io;
};

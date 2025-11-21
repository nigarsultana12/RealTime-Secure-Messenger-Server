import jwt from "jsonwebtoken";
import Message from "../models/Message.js";
import { getEncryptionKey, encryptMessage } from "../utils/encrypt.js";

export const setupSocket = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error("No token"));

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) return next(new Error("Invalid token"));
      socket.userId = decoded.userId;
      next();
    });
  });

  io.on("connection", (socket) => {
    console.log("User connected:", socket.userId);

    socket.on("joinChat", (partnerId) => {
      const room = [socket.userId, partnerId].sort().join("_");
      socket.join(room);
    });

    socket.on("sendMessage", async ({ receiverId, message }) => {
      const key = getEncryptionKey(socket.userId, receiverId);
      const encrypted = encryptMessage(message, key);

      const msg = await Message.create({
        senderId: socket.userId,
        receiverId,
        encryptedMessage: encrypted,
      });

      const room = [socket.userId, receiverId].sort().join("_");
      io.to(room).emit("receiveMessage", {
        _id: msg._id,
        senderId: socket.userId,
        message,
        timestamp: msg.timestamp,
        isSent: socket.userId === socket.userId,
      });
    });
  });
};

import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import Message from "../models/Message.js";
import {
  encryptMessage,
  decryptMessage,
  getEncryptionKey,
} from "../utils/encrypt.js";

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  const { receiverId, message } = req.body;
  const senderId = req.userId;
  const key = getEncryptionKey(senderId, receiverId);
  const encrypted = encryptMessage(message, key);

  try {
    const msg = await Message.create({
      senderId,
      receiverId,
      encryptedMessage: encrypted,
    });
    res.status(201).json(msg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:userId", authMiddleware, async (req, res) => {
  const { userId } = req.params;
  const currentUserId = req.userId;

  try {
    const messages = await Message.find({
      $or: [
        { senderId: currentUserId, receiverId: userId },
        { senderId: userId, receiverId: currentUserId },
      ],
    }).sort("timestamp");

    const key = getEncryptionKey(currentUserId, userId);
    const decrypted = messages.map((m) => ({
      ...m._doc,
      message: decryptMessage(m.encryptedMessage, key),
      isSent: m.senderId.toString() === currentUserId,
    }));

    res.json(decrypted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

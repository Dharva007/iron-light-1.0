// Routes/chat.routes.js
import { Router } from "express";
import { chatController } from "../Controller/chat.controller.js";
import { authUser } from "../middleware/auth.middleware.js"; // optional: require auth

const router = Router();

router.post("/chat", authUser, chatController); // use authUser if you want only logged-in users
// or router.post('/chat', chatController); // if public

export default router;

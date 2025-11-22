import jwt from "jsonwebtoken";
import redisClient from "../service/redis.service.js";

export const authUser = async (req, res, next) => {
  try {
    let token = req.cookies?.token;
    if (!token && req.headers.authorization) {
      const parts = req.headers.authorization.split(" ");
      if (parts[0] === "Bearer" && parts[1]) token = parts[1];
    }

    if (!token) return res.status(401).json({ error: "Unauthorized - No token provided" });

    const isBlacklisted = await redisClient.get(token);
    if (isBlacklisted) return res.status(401).json({ error: "Unauthorized - Token blacklisted" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Unauthorized - Invalid token" });
  }
};

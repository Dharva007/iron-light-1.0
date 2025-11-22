import * as UserService from "../service/user.service.js";
import userModel from "../models/user.model.js";
import { validationResult } from "express-validator";
import redisClient from "../service/redis.service.js";


// 🟢 Create User
export const createUserController = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { email, password } = req.body;

    const user = await UserService.createUser({ email, password });
    const token = user.generateJWT();

    delete user._doc.password;

    return res.status(201).json({
      message: "User created successfully",
      user,
      token,
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};


// 🟢 Login User
export const loginUserController = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email }).select("+password");
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const isMatch = await user.isValidPassword(password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    const token = user.generateJWT();

    delete user._doc.password;

    return res.status(200).json({
      message: "Login successful",
      user,
      token,
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};


// 🟢 Get Profile
export const profileController = async (req, res) => {
  return res.status(200).json({
    message: "Profile fetched successfully",
    user: req.user,
  });
};


// 🟢 Logout User
export const logoutController = async (req, res) => {
  try {
    const token = req.cookies?.token || req.headers?.authorization?.split(" ")[1];

    if (!token) return res.status(400).json({ message: "No token provided" });

    await redisClient.set(token, "logout", "EX", 24 * 60 * 60);

    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


// 🟢 Get All Users
export const getAllUsersController = async (req, res) => {
  try {
    const loggedInUser = await userModel.findOne({
      email: req.user.email,
    });

    if (!loggedInUser) {
      return res.status(404).json({ error: "User not found" });
    }

    // ❌ Bug fix: UserService not userService (capitalization mismatch)
    const allUsers = await UserService.getAllUsers({
      userId: loggedInUser._id,
    
    });

    

    return res.status(200).json({
      users: allUsers,
    });
  } catch (error) {
    console.error("Get All Users Error:", error);
    return res.status(400).json({ error: error.message });
  }
};

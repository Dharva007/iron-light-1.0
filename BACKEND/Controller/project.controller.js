import * as projectService from "../service/project.service.js";
import { validationResult } from "express-validator";
import userModel from "../models/user.model.js";

// Create Project
export const createProject = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { name } = req.body;
    const user = await userModel.findOne({ email: req.user.email });
    if (!user) return res.status(404).json({ error: "User not found" });

    const project = await projectService.createProject({ name, userId: user._id });
    return res.status(201).json({ message: "Project created successfully", project });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

// Get All Projects
export const getAllProject = async (req, res) => {
  try {
    const user = await userModel.findOne({ email: req.user.email });
    if (!user) return res.status(404).json({ error: "User not found" });

    const projects = await projectService.getAllProjectByUserId({ userId: user._id });
    return res.status(200).json({ projects });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

// Add Users to Project
export const addUserToProject = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { projectId, users } = req.body;
    const user = await userModel.findOne({ email: req.user.email });
    if (!user) return res.status(404).json({ error: "User not found" });

    const project = await projectService.addUserToProject({
      projectId,
      users,
      userId: user._id,
    });

    return res.status(200).json({ message: "Users added successfully", project });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};
  
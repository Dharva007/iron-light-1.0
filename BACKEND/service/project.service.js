import projectModel from "../models/project.models.js";
import mongoose from "mongoose"; 

export const createProject = async ({ name, userId }) => {
  if (!name) throw new Error("Project name is required");
  if (!userId) throw new Error("UserID is required");

  try {
    const project = await projectModel.create({
      name,
      users: [userId],
    });

    return project;
  } catch (error) {
    if (error.code === 11000) {
      throw new Error(`Project name "${name}" already exists.`);
    }
    throw error;
  }
};

export const getAllProjectByUserId = async ({ userId }) => {
  if (!userId) throw new Error("UserId is required");

  return projectModel.find({ users: userId });
};

export const addUserToProject = async ({ projectId, users, userId }) => {
  if (!projectId) throw new Error("ProjectId is required");
  if (!mongoose.Types.ObjectId.isValid(projectId)) throw new Error("Invalid ProjectId");
  if (!users || !Array.isArray(users) || users.length === 0)
    throw new Error("Users array is required and cannot be empty");

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) throw new Error("Invalid userId");

  const project = await projectModel.findOne({ _id: projectId, users: userId });
  if (!project) throw new Error("You are not part of this project");

  const updatedProject = await projectModel.findByIdAndUpdate(
    projectId,
    { $addToSet: { users: { $each: users } } },
    { new: true }
  );

  return updatedProject;
  
};

import { Router } from "express";
import { body } from "express-validator"; 
import * as projectController from '../Controller/project.controller.js';
import * as authMiddelWare from '../middleware/auth.middleware.js';

const router = Router();



// Create Project 
// -------------------------------------------------------

router.post(
  '/create', 
  authMiddelWare.authUser,
  body('name').isString().withMessage('Project name is required'),
  projectController.createProject
);




// Get All Projects 
// ------------------------------------------------------

router.get(
  '/all', 
  authMiddelWare.authUser,
  projectController.getAllProject
);




// Add Users to Project 
// ----------------------------------------------------

router.put(
  '/add-user',
  authMiddelWare.authUser,
  body('projectId').isString().withMessage('project iD is required'),
  body('users')
    .isArray({ min: 1 }).withMessage('Users must be an array of strings')
    .bail()
    .custom(users => users.every(user => typeof user === 'string'))
    .withMessage('Each user must be a string'),
  projectController.addUserToProject
);



export default router;

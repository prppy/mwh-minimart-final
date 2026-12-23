import express from "express";
const userRouter = express.Router();
import * as userController from "../controllers/userController.js";
import { optionalAccessToken, selfOrStaff, staffOnly } from "../middlewares/jwtMiddleware.js";

// Visitors get only the names for the sign-in list; staff get full records
userRouter.get('/', optionalAccessToken, userController.getAllUsers);
userRouter.get('/role', staffOnly, userController.readUsersByRole);
userRouter.get('/:id', selfOrStaff('id'), userController.getUserById);
// Residents can only change their own profile style (see the controller)
userRouter.put('/:id', selfOrStaff('id'), userController.updateUser);
userRouter.delete('/:id', staffOnly, userController.deleteUser);


export default userRouter;

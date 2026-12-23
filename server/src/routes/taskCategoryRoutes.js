// routes/taskCategories.js
import express from 'express';
import * as taskCategoryController from '../controllers/taskCategoryController.js';
import { staffOnly } from '../middlewares/jwtMiddleware.js';

const taskCategoryRouter = express.Router();

taskCategoryRouter.get('/', taskCategoryController.getAllTaskCategories);
taskCategoryRouter.get('/:id', taskCategoryController.getTaskCategoryById);
taskCategoryRouter.post('/', staffOnly, taskCategoryController.createTaskCategory);
taskCategoryRouter.put('/:id', staffOnly, taskCategoryController.updateTaskCategory);
taskCategoryRouter.delete('/:id', staffOnly, taskCategoryController.deleteTaskCategory);

export default taskCategoryRouter;

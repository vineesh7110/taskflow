import { Router } from 'express';
import * as tasks from '../controllers/taskController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createTaskSchema,
  listTasksSchema,
  summarySchema,
  taskIdSchema,
  updateTaskSchema,
} from '../validators/taskValidators.js';

const router = Router();

router.use(requireAuth);

router.post('/', validate(createTaskSchema), tasks.createTask);
router.get('/', validate(listTasksSchema), tasks.listTasks);
router.get('/summary', validate(summarySchema), tasks.getSummary); // must stay above /:id
router.get('/:id', validate(taskIdSchema), tasks.getTask);
router.put('/:id', validate(updateTaskSchema), tasks.updateTask);
router.delete('/:id', validate(taskIdSchema), tasks.deleteTask);

export default router;

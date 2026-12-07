import { Router } from 'express';
import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent
} from '../controllers/studentController.js';

const router = Router();

router.route('/').get(getStudents).post(createStudent);
router.route('/:id').put(updateStudent).delete(deleteStudent);

export default router;

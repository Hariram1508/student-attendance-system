import { Router } from 'express';
import {
  getAttendanceByDate,
  markAttendance,
  getReport,
  getStats
} from '../controllers/attendanceController.js';

const router = Router();

router.get('/', getAttendanceByDate);
router.post('/mark', markAttendance);
router.get('/report', getReport);
router.get('/stats', getStats);

export default router;

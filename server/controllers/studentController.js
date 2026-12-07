import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/students?search=&className=
export const getStudents = asyncHandler(async (req, res) => {
  const { search = '', className } = req.query;
  const filter = {};

  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { rollNo: rx }];
  }
  if (className) filter.className = className;

  const students = await Student.find(filter).sort({ rollNo: 1 });
  res.json(students);
});

// POST /api/students
export const createStudent = asyncHandler(async (req, res) => {
  const student = await Student.create(req.body);
  res.status(201).json(student);
});

// PUT /api/students/:id
export const updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  if (!student) return res.status(404).json({ message: 'Student not found' });
  res.json(student);
});

// DELETE /api/students/:id  (also removes their attendance history)
export const deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ message: 'Student not found' });

  await Attendance.deleteMany({ student: student._id });
  await student.deleteOne();
  res.json({ message: 'Student and attendance history deleted' });
});

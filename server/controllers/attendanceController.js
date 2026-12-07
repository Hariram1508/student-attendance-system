import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const VALID_STATUS = ['present', 'absent', 'late'];
const LOW_THRESHOLD = 75; // percent

// "2026-12-07" -> Date at UTC midnight (returns null if invalid)
const normalizeDate = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const d = new Date(value);
  if (isNaN(d)) return null;
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

// Builds per-student attendance summary for a date range
const buildReport = async ({ className, from, to }) => {
  const studentFilter = { active: true };
  if (className) studentFilter.className = className;

  const students = await Student.find(studentFilter).sort({ rollNo: 1 });
  const recordFilter = { student: { $in: students.map((s) => s._id) } };

  const dateFilter = {};
  const fromDate = normalizeDate(from);
  const toDate = normalizeDate(to);
  if (fromDate) dateFilter.$gte = fromDate;
  if (toDate) dateFilter.$lte = toDate;
  if (Object.keys(dateFilter).length) recordFilter.date = dateFilter;

  const records = await Attendance.find(recordFilter);

  const counts = {};
  for (const r of records) {
    const key = String(r.student);
    counts[key] = counts[key] || { present: 0, late: 0, absent: 0 };
    counts[key][r.status] += 1;
  }

  return students.map((s) => {
    const c = counts[String(s._id)] || { present: 0, late: 0, absent: 0 };
    const total = c.present + c.late + c.absent;
    const attended = c.present + c.late; // late counts as attended
    return {
      studentId: s._id,
      name: s.name,
      rollNo: s.rollNo,
      className: s.className,
      total,
      present: c.present,
      late: c.late,
      absent: c.absent,
      percentage: total ? Math.round((attended / total) * 100) : 0
    };
  });
};

// GET /api/attendance?date=YYYY-MM-DD&className=X  -> roster with today's status
export const getAttendanceByDate = asyncHandler(async (req, res) => {
  const { date, className } = req.query;
  const day = normalizeDate(date);
  if (!day) return res.status(400).json({ message: 'Valid date is required' });

  const filter = { active: true };
  if (className) filter.className = className;

  const students = await Student.find(filter).sort({ rollNo: 1 });
  const records = await Attendance.find({
    date: day,
    student: { $in: students.map((s) => s._id) }
  });

  const statusMap = new Map(records.map((r) => [String(r.student), r.status]));

  res.json(
    students.map((s) => ({
      student: s,
      status: statusMap.get(String(s._id)) || null
    }))
  );
});

// POST /api/attendance/mark  { date, records: [{ student, status }] }
export const markAttendance = asyncHandler(async (req, res) => {
  const { date, records } = req.body;
  const day = normalizeDate(date);
  if (!day) return res.status(400).json({ message: 'Valid date is required' });

  if (!Array.isArray(records) || records.length === 0) {
    return res.status(400).json({ message: 'No attendance records provided' });
  }

  const invalid = records.find((r) => !VALID_STATUS.includes(r.status));
  if (invalid) return res.status(400).json({ message: `Invalid status: ${invalid.status}` });

  const students = await Student.find({
    _id: { $in: records.map((r) => r.student) }
  }).select('className');
  const classMap = new Map(students.map((s) => [String(s._id), s.className]));

  const ops = records.map((r) => ({
    updateOne: {
      filter: { student: r.student, date: day },
      update: {
        $set: {
          status: r.status,
          className: classMap.get(String(r.student))
        }
      },
      upsert: true
    }
  }));

  await Attendance.bulkWrite(ops);
  res.json({ message: `Attendance saved for ${records.length} students` });
});

// GET /api/attendance/report?className=&from=&to=
export const getReport = asyncHandler(async (req, res) => {
  const report = await buildReport(req.query);
  res.json(report);
});

// GET /api/attendance/stats?date=YYYY-MM-DD  (dashboard)
export const getStats = asyncHandler(async (req, res) => {
  const day = normalizeDate(req.query.date) || normalizeDate(new Date());

  const [totalStudents, dayRecords, report] = await Promise.all([
    Student.countDocuments({ active: true }),
    Attendance.find({ date: day }),
    buildReport({})
  ]);

  const today = { present: 0, late: 0, absent: 0, marked: dayRecords.length };
  dayRecords.forEach((r) => {
    today[r.status] += 1;
  });

  const lowAttendance = report
    .filter((r) => r.total > 0 && r.percentage < LOW_THRESHOLD)
    .sort((a, b) => a.percentage - b.percentage)
    .slice(0, 10);

  res.json({ totalStudents, today, lowAttendance, threshold: LOW_THRESHOLD });
});

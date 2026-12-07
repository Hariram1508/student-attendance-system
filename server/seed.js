import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Student from './models/Student.js';
import Attendance from './models/Attendance.js';

dotenv.config();

const CLASSES = ['10-A', '10-B', '9-A'];
const STUDENTS_PER_CLASS = 15;
const DAYS_TO_GENERATE = 30;

const FIRST_NAMES = [
  'Arun', 'Priya', 'Karthik', 'Divya', 'Surya', 'Meena', 'Vignesh', 'Anitha',
  'Ramesh', 'Kavya', 'Hari', 'Sneha', 'Dinesh', 'Lakshmi', 'Ajay', 'Nithya'
];
const LAST_NAMES = ['Kumar', 'Raj', 'Selvam', 'Devi', 'Murugan', 'Sharma', 'Iyer', 'Nair'];

const clearFirst = process.argv.includes('--clear');

// Make a date at UTC midnight (same format the API uses)
const dayAt = (daysAgo) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  if (clearFirst) {
    await Attendance.deleteMany({});
    await Student.deleteMany({});
    console.log('🗑️  Old data cleared');
  }

  // 1. Create students (safe to re-run: existing roll numbers are not duplicated)
  const studentOps = [];
  CLASSES.forEach((className) => {
    for (let i = 1; i <= STUDENTS_PER_CLASS; i++) {
      const rollNo = `${className}-${String(i).padStart(3, '0')}`;
      const name = `${FIRST_NAMES[(i + className.length) % FIRST_NAMES.length]} ${
        LAST_NAMES[(i * 3) % LAST_NAMES.length]
      }`;
      studentOps.push({
        updateOne: {
          filter: { rollNo },
          update: {
            $setOnInsert: {
              name,
              rollNo,
              className,
              email: `${rollNo.toLowerCase()}@school.test`,
              phone: `98${String(10000000 + i * 137 + className.length).slice(0, 8)}`,
              active: true
            }
          },
          upsert: true
        }
      });
    }
  });
  await Student.bulkWrite(studentOps);
  const students = await Student.find({ active: true });
  console.log(`👩‍🎓 ${students.length} students ready`);

  // 2. Create attendance for the last 30 days (Sundays skipped)
  const attendanceOps = [];
  students.forEach((student) => {
    // Each student has their own attendance rate (60% to 98%)
    const rate = 0.6 + Math.random() * 0.38;

    for (let daysAgo = DAYS_TO_GENERATE - 1; daysAgo >= 0; daysAgo--) {
      const date = dayAt(daysAgo);
      if (date.getUTCDay() === 0) continue; // skip Sunday

      const roll = Math.random();
      let status = 'absent';
      if (roll < rate) status = 'present';
      else if (roll < rate + 0.05) status = 'late';

      attendanceOps.push({
        updateOne: {
          filter: { student: student._id, date },
          update: { $set: { status, className: student.className } },
          upsert: true
        }
      });
    }
  });

  await Attendance.bulkWrite(attendanceOps);
  console.log(`📝 ${attendanceOps.length} attendance records ready`);

  console.log('🎉 Seeding complete!');
};

seed()
  .catch((err) => console.error('❌ Seed failed:', err.message))
  .finally(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
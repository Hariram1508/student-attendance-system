import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    className: { type: String, trim: true },
    date: { type: Date, required: true }, // stored as UTC midnight
    status: { type: String, enum: ['present', 'absent', 'late'], required: true }
  },
  { timestamps: true }
);

// One record per student per day
attendanceSchema.index({ student: 1, date: 1 }, { unique: true });

export default mongoose.model('Attendance', attendanceSchema);

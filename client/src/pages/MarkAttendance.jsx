import { useEffect, useState } from 'react';
import api, { getErr, toDateStr } from '../api/api.js';

const STATUS_STYLES = {
  present: 'bg-emerald-600 text-white border-emerald-600',
  late: 'bg-amber-500 text-white border-amber-500',
  absent: 'bg-red-500 text-white border-red-500'
};

export default function MarkAttendance() {
  const [classes, setClasses] = useState([]);
  const [className, setClassName] = useState('');
  const [date, setDate] = useState(toDateStr());
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Load class list from students
  useEffect(() => {
    api
      .get('/students')
      .then(({ data }) => {
        const list = [...new Set(data.map((s) => s.className))].sort();
        setClasses(list);
        if (list.length) setClassName((prev) => prev || list[0]);
      })
      .catch((err) => setError(getErr(err)));
  }, []);

  // Load roster for selected class + date
  useEffect(() => {
    if (!className) return;
    setMessage('');
    api
      .get('/attendance', { params: { date, className } })
      .then(({ data }) =>
        setRows(data.map((r) => ({ student: r.student, status: r.status || 'present' })))
      )
      .catch((err) => setError(getErr(err)));
  }, [date, className]);

  const setStatus = (id, status) =>
    setRows((prev) => prev.map((r) => (r.student._id === id ? { ...r, status } : r)));

  const markAll = (status) => setRows((prev) => prev.map((r) => ({ ...r, status })));

  const handleSave = async () => {
    try {
      setError('');
      const { data } = await api.post('/attendance/mark', {
        date,
        records: rows.map((r) => ({ student: r.student._id, status: r.status }))
      });
      setMessage(data.message);
    } catch (err) {
      setError(getErr(err));
    }
  };

  const counts = rows.reduce(
    (acc, r) => ({ ...acc, [r.status]: acc[r.status] + 1 }),
    { present: 0, late: 0, absent: 0 }
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Mark Attendance</h2>

      <div className="card flex flex-wrap gap-4 items-end">
        <label className="text-sm font-medium text-slate-700">
          Class
          <select
            className="input mt-1 w-48"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
          >
            {classes.length === 0 && <option value="">No students yet</option>}
            {classes.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">
          Date
          <input
            type="date"
            className="input mt-1 w-48"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <div className="flex gap-2">
          <button className="btn-status border-emerald-600 text-emerald-700" onClick={() => markAll('present')}>
            All Present
          </button>
          <button className="btn-status border-red-500 text-red-600" onClick={() => markAll('absent')}>
            All Absent
          </button>
        </div>
        <p className="text-sm text-slate-600 ml-auto">
          P: {counts.present} · L: {counts.late} · A: {counts.absent}
        </p>
      </div>

      {error && <p className="text-red-600">{error}</p>}
      {message && <p className="text-emerald-700">{message}</p>}

      <div className="card">
        {rows.length === 0 ? (
          <p className="text-slate-500 text-center py-6">No students in this class.</p>
        ) : (
          <ul className="divide-y">
            {rows.map((r) => (
              <li key={r.student._id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{r.student.name}</p>
                  <p className="text-sm text-slate-500">{r.student.rollNo}</p>
                </div>
                <div className="flex gap-2">
                  {['present', 'late', 'absent'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatus(r.student._id, status)}
                      className={`btn-status capitalize ${
                        r.status === status
                          ? STATUS_STYLES[status]
                          : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {status === 'present' ? 'P' : status === 'late' ? 'L' : 'A'}{' '}
                      <span className="hidden sm:inline">{status}</span>
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {rows.length > 0 && (
        <button className="btn-primary w-full md:w-auto" onClick={handleSave}>
          Save Attendance
        </button>
      )}
    </div>
  );
}

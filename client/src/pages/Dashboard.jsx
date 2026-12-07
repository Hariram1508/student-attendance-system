import { useEffect, useState } from 'react';
import api, { getErr, toDateStr } from '../api/api.js';

export default function Dashboard() {
  const [date, setDate] = useState(toDateStr());
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/attendance/stats', { params: { date } })
      .then((res) => setStats(res.data))
      .catch((err) => setError(getErr(err)));
  }, [date]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!stats) return <p className="text-slate-500">Loading...</p>;

  const cards = [
    { label: 'Total Students', value: stats.totalStudents, color: 'text-indigo-700' },
    { label: 'Present Today', value: stats.today.present, color: 'text-emerald-600' },
    { label: 'Late Today', value: stats.today.late, color: 'text-amber-600' },
    { label: 'Absent Today', value: stats.today.absent, color: 'text-red-600' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <input
          type="date"
          className="input w-auto"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="card">
            <p className="text-slate-500 text-sm">{c.label}</p>
            <p className={`text-3xl font-bold mt-2 ${c.color}`}>{c.value}</p>
          </div>
        ))}
      </div>

      <p className="text-sm text-slate-600">
        Attendance marked for {stats.today.marked} of {stats.totalStudents} students on this date.
      </p>

      <div className="card">
        <h3 className="font-semibold text-lg mb-3">
          ⚠️ Low Attendance (below {stats.threshold}%)
        </h3>
        {stats.lowAttendance.length === 0 ? (
          <p className="text-emerald-600">Great! No student is below the threshold.</p>
        ) : (
          <ul className="divide-y">
            {stats.lowAttendance.map((s) => (
              <li key={s.studentId} className="py-2 flex justify-between text-sm">
                <span>
                  <span className="font-medium">{s.name}</span>{' '}
                  <span className="text-slate-500">({s.rollNo} · {s.className})</span>
                </span>
                <span className="text-red-600 font-semibold">{s.percentage}%</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

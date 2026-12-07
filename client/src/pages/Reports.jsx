import { useEffect, useState } from 'react';
import api, { getErr, toDateStr } from '../api/api.js';

const firstOfMonth = () => {
  const d = new Date();
  return toDateStr(new Date(d.getFullYear(), d.getMonth(), 1));
};

export default function Reports() {
  const [classes, setClasses] = useState([]);
  const [className, setClassName] = useState('');
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(toDateStr());
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/students')
      .then(({ data }) => setClasses([...new Set(data.map((s) => s.className))].sort()))
      .catch((err) => setError(getErr(err)));
  }, []);

  const loadReport = async () => {
    try {
      setError('');
      const { data } = await api.get('/attendance/report', {
        params: { className, from, to }
      });
      setRows(data);
    } catch (err) {
      setError(getErr(err));
    }
  };

  useEffect(() => {
    loadReport();
  }, [className, from, to]);

  const exportCSV = () => {
    const header = ['Roll No', 'Name', 'Class', 'Total Days', 'Present', 'Late', 'Absent', 'Percentage'];
    const lines = rows.map((r) =>
      [r.rollNo, r.name, r.className, r.total, r.present, r.late, r.absent, `${r.percentage}%`]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [header.join(','), ...lines].join('\n');

    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-${from}-to-${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Attendance Report</h2>
        <button className="btn-primary" onClick={exportCSV} disabled={rows.length === 0}>
          Export CSV
        </button>
      </div>

      <div className="card grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <label className="text-sm font-medium text-slate-700">
          Class
          <select className="input mt-1" value={className} onChange={(e) => setClassName(e.target.value)}>
            <option value="">All classes</option>
            {classes.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">
          From
          <input type="date" className="input mt-1" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="text-sm font-medium text-slate-700">
          To
          <input type="date" className="input mt-1" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        <button className="btn-primary" onClick={loadReport}>Refresh</button>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-slate-500">
            <tr>
              <th className="py-2">Roll No</th>
              <th>Name</th>
              <th>Class</th>
              <th className="text-center">Days</th>
              <th className="text-center">P</th>
              <th className="text-center">L</th>
              <th className="text-center">A</th>
              <th>Attendance</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.studentId} className="border-b hover:bg-slate-50">
                <td className="py-2 font-medium">{r.rollNo}</td>
                <td>{r.name}</td>
                <td>{r.className}</td>
                <td className="text-center">{r.total}</td>
                <td className="text-center text-emerald-600">{r.present}</td>
                <td className="text-center text-amber-600">{r.late}</td>
                <td className="text-center text-red-600">{r.absent}</td>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="w-32 bg-slate-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${r.percentage >= 75 ? 'bg-emerald-500' : 'bg-red-500'}`}
                        style={{ width: `${r.percentage}%` }}
                      />
                    </div>
                    <span className={`font-semibold ${r.percentage >= 75 ? 'text-emerald-700' : 'text-red-600'}`}>
                      {r.percentage}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan="8" className="py-4 text-center text-slate-500">No data for this range</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

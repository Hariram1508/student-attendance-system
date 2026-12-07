import { useEffect, useState } from 'react';
import api, { getErr } from '../api/api.js';

const emptyForm = { name: '', rollNo: '', className: '', email: '', phone: '' };

const fields = [
  ['name', 'Full name', 'text', true],
  ['rollNo', 'Roll number', 'text', true],
  ['className', 'Class (e.g. 10-A)', 'text', true],
  ['email', 'Email', 'email', false],
  ['phone', 'Phone', 'text', false]
];

export default function Students() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const loadStudents = async (q) => {
    try {
      const { data } = await api.get('/students', { params: { search: q } });
      setStudents(data);
    } catch (err) {
      setError(getErr(err));
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => loadStudents(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await api.post('/students', form);
      setForm(emptyForm);
      loadStudents(search);
    } catch (err) {
      setError(getErr(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student and all their attendance records?')) return;
    try {
      await api.delete(`/students/${id}`);
      loadStudents(search);
    } catch (err) {
      setError(getErr(err));
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Students</h2>

      <form onSubmit={handleSubmit} className="card grid grid-cols-1 md:grid-cols-3 gap-4">
        {fields.map(([name, label, type, required]) => (
          <label key={name} className="text-sm font-medium text-slate-700">
            {label}
            <input
              className="input mt-1"
              type={type}
              name={name}
              value={form[name]}
              onChange={handleChange}
              required={required}
            />
          </label>
        ))}
        <div className="md:col-span-3">
          <button className="btn-primary">Add Student</button>
        </div>
      </form>

      {error && <p className="text-red-600">{error}</p>}

      <div className="card">
        <input
          className="input mb-4"
          placeholder="Search by name or roll number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-slate-500">
              <tr>
                <th className="py-2">Roll No</th>
                <th>Name</th>
                <th>Class</th>
                <th>Email</th>
                <th>Phone</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id} className="border-b hover:bg-slate-50">
                  <td className="py-2 font-medium">{s.rollNo}</td>
                  <td>{s.name}</td>
                  <td>{s.className}</td>
                  <td>{s.email}</td>
                  <td>{s.phone}</td>
                  <td className="text-right">
                    <button className="btn-danger" onClick={() => handleDelete(s._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-4 text-center text-slate-500">No students found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

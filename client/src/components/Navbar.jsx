import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/students', label: 'Students' },
  { to: '/attendance', label: 'Mark Attendance' },
  { to: '/reports', label: 'Reports' }
];

export default function Navbar() {
  return (
    <nav className="bg-indigo-700 text-white shadow">
      <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-bold">🎓 Attendance System</h1>
        <div className="flex flex-wrap gap-2">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg transition ${
                  isActive ? 'bg-white text-indigo-700 font-semibold' : 'hover:bg-indigo-600'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}

import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Cloud, Server, PlusCircle, Receipt, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-slate-900 text-lg shrink-0">
          <Cloud className="w-6 h-6 text-indigo-600" />
          <span>CloudDeck</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
          <NavLink to="/" end className={navLinkClass}>
            <Server className="w-4 h-4" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/launch" className={navLinkClass}>
            <PlusCircle className="w-4 h-4" />
            <span>Launch</span>
          </NavLink>
          <NavLink to="/billing" className={navLinkClass}>
            <Receipt className="w-4 h-4" />
            <span>Billing</span>
          </NavLink>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden sm:inline text-sm text-slate-600">
            Hi, <strong className="text-slate-900">{user.name}</strong>
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

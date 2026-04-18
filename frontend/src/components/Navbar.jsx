import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, reset } from '../store/slices/authSlice';
import { Scissors, User, LogOut } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const onLogout = () => {
    dispatch(logout());
    dispatch(reset());
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 px-6 py-4 flex justify-between items-center backdrop-blur-md bg-black/20 border-b border-white/10">
      <Link to="/" className="flex items-center gap-2 group">
        <div className="p-2 bg-accent-blue/20 rounded-lg group-hover:bg-accent-blue/40 transition-all">
          <Scissors className="text-accent-blue w-6 h-6" />
        </div>
        <span className="text-xl font-bold tracking-tighter neon-text">
          SMART<span className="text-accent-blue">BARBER</span>
        </span>
      </Link>

      <div className="flex items-center gap-6">
        {user ? (
          <>
            <Link to={user.role === 'owner' ? '/dashboard' : '/profile'} className="flex items-center gap-2 text-sm hover:text-accent-blue transition-colors">
              <User size={18} />
              <span>{user.name}</span>
            </Link>
            <button onClick={onLogout} className="glass-btn flex items-center gap-2 !px-4 !py-1 text-sm">
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-sm hover:text-accent-blue transition-colors">Login</Link>
            <Link to="/signup" className="glass-btn text-sm">Join Now</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

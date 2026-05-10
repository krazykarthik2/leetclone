import { Link, useNavigate } from 'react-router-dom';
import { Terminal, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <Terminal className="w-6 h-6 text-accent" />
          <span>Leet<span className="text-accent">Clone</span></span>
        </Link>
        
        <div className="flex items-center gap-6">
          <Link to="/questions" className="text-muted hover:text-foreground transition-colors text-sm font-medium">
            Questions
          </Link>
          
          {user?.roles.includes('ROLE_ADMIN') && (
            <Link to="/admin" className="text-muted hover:text-foreground transition-colors text-sm font-medium">
              Admin
            </Link>
          )}
          
          <div className="h-4 w-[1px] bg-border mx-2" />
          
          {user ? (
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground bg-accent/5 px-3 py-1.5 rounded-full border border-accent/10">
                <UserIcon className="w-4 h-4 text-accent" />
                <span>{user.username}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 text-muted hover:text-red-400 transition-colors text-sm font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-muted hover:text-foreground transition-colors text-sm font-medium">
                Login
              </Link>
              <Link 
                to="/signup" 
                className="px-4 py-2 bg-accent text-white rounded-lg text-sm font-semibold hover:bg-accent/90 transition-all hover:shadow-lg hover:shadow-accent/20"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

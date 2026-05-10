import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { LogIn, Loader2 } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [error, setError] = useState('');
  const [showTotp, setShowTotp] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/signin', { username, password, totpCode });
      login(response.data);
      navigate('/');
    } catch (err: any) {
      if (err.response?.data?.message === 'Error: TOTP code required') {
        setShowTotp(true);
        setError('Two-Factor Authentication required');
      } else {
        setError(err.response?.data?.message || 'Failed to login. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 bg-card border border-border rounded-xl shadow-2xl">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-accent/10 rounded-lg">
          <LogIn className="w-6 h-6 text-accent" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight">Welcome Back</h2>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2 text-muted">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
            required
            autoComplete="username"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-muted">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
            required
            autoComplete="current-password"
          />
        </div>

        {showTotp && (
          <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
            <label className="block text-sm font-medium text-accent">TOTP Code</label>
            <input
              type="text"
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value)}
              placeholder="123456"
              className="w-full px-4 py-2 bg-background border border-accent/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all text-center tracking-widest font-mono"
              required
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-accent text-white rounded-lg font-semibold hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-border text-center">
        <p className="text-muted text-sm">
          Don't have an account?{' '}
          <Link to="/signup" className="text-accent hover:underline font-medium">
            Create one now
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

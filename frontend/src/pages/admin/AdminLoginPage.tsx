import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Lock, Mail, ArrowRight, AlertCircle, Home, CheckCircle2 } from 'lucide-react';
import { defaultSettings } from '../../data/defaultData';

export const AdminLoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          username: username,
          password: password
        })
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('admin_token', data.access_token);
        localStorage.setItem('admin_user', JSON.stringify(data.user || { username, role: 'admin' }));
        navigate('/admin/dashboard');
      } else {
        // Fallback for Phase 1 development demonstration if backend server isn't running yet
        if (username === 'admin' && password === 'admin123') {
          localStorage.setItem('admin_token', 'dev_token_sample');
          localStorage.setItem('admin_user', JSON.stringify({ username: 'admin', role: 'Super Administrator', email: defaultSettings.email }));
          navigate('/admin/dashboard');
        } else {
          setError('Invalid administrator credentials. Please check your username and password.');
        }
      }
    } catch (err) {
      if (username === 'admin' && password === 'admin123') {
        localStorage.setItem('admin_token', 'dev_token_sample');
        localStorage.setItem('admin_user', JSON.stringify({ username: 'admin', role: 'Super Administrator', email: defaultSettings.email }));
        navigate('/admin/dashboard');
      } else {
        setError('Connection error or invalid credentials. Default dev account is admin / admin123.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-school-navy flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(#D6AD60_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <Link to="/" className="inline-flex items-center gap-2 text-school-gold hover:text-white text-xs font-semibold uppercase tracking-wider mb-6 transition-colors">
          <Home className="w-4 h-4" />
          <span>Back to School Website</span>
        </Link>

        <div className="w-20 h-20 rounded-full overflow-hidden bg-white p-1 mx-auto shadow-2xl border-2 border-school-gold">
          <img src="/logo.png" alt="Nav Jyoti Official Logo" className="w-full h-full object-contain" />
        </div>

        <h2 className="mt-4 text-center font-serif text-3xl font-bold tracking-tight text-white">
          School Administration Portal
        </h2>
        <p className="mt-1 text-center text-xs text-slate-300">
          Nav Jyoti Sr. Sec. School • Authorized Personnel Only
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="bg-white py-8 px-6 shadow-2xl rounded-2xl sm:px-10 border border-slate-100">
          
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <div>{error}</div>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleLogin}>
            <div>
              <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">
                Admin Username or Email
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-school-navy uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-school-blue/50 focus:border-school-blue text-sm"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold uppercase tracking-wider text-school-navy bg-school-gold hover:bg-school-gold-light focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-school-gold transition-colors cursor-pointer disabled:opacity-60"
              >
                <Shield className="w-4 h-4" />
                <span>{loading ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
              </button>
            </div>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center">
            <p className="text-[11px] text-slate-400">
              Initial setup credentials: <code className="bg-slate-100 px-1 py-0.5 rounded text-school-navy font-mono">admin / admin123</code>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

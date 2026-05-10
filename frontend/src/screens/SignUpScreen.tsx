import { useEffect, useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

export const SignUpScreen: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const { signup, error, loading } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Darely | Sign Up';
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password || !agreeToTerms) return;

    try {
      await signup(email, password);
      navigate('/onboarding');
    } catch {
      // handled by store
    }
  };

  return (
    <div className="darely-shell flex items-center">
      <div className="w-full">
        <h1 className="text-4xl font-bold mb-2">Create account.</h1>
        <p className="text-secondary mb-8">One dare a day. Start now.</p>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div>
            <label className="block text-secondary text-sm mb-1">Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
<<<<<<< HEAD
              className="w-full rounded-xl px-4 py-3 bg-[#141414] border border-[#1a1a1a] text-white outline-none"
              placeholder="e.g Simon Seek"
=======
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-700 transition-colors text-gray-900 dark:text-white"
              placeholder="Your full name"
>>>>>>> 1f643784341f0f460605ad87753dad965a80b6cb
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-secondary text-sm mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
<<<<<<< HEAD
              className="w-full rounded-xl px-4 py-3 bg-[#141414] border border-[#1a1a1a] text-white outline-none"
              placeholder="e.g simon@netmail.com"
=======
              onBlur={() => validateEmail(email)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-700 transition-colors text-gray-900 dark:text-white"
              placeholder="example@email.com"
>>>>>>> 1f643784341f0f460605ad87753dad965a80b6cb
              disabled={loading}
              required
            />
          </div>

          <div>
            <label className="block text-secondary text-sm mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl px-4 py-3 bg-[#141414] border border-[#1a1a1a] text-white outline-none"
              placeholder="••••••••"
              disabled={loading}
              required
              minLength={8}
            />
          </div>

          <label className="flex items-center gap-3 text-secondary text-sm">
            <input type="checkbox" checked={agreeToTerms} onChange={(e) => setAgreeToTerms(e.target.checked)} />
            I agree to terms
          </label>

          {error && <div className="text-red-400 text-sm">{error}</div>}

          <button type="submit" disabled={loading || !agreeToTerms} className="darely-btn darely-btn-primary mt-2">
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-secondary text-sm mt-6 text-center">
          Already have an account? <Link to="/signin" style={{ color: 'var(--mode-primary)' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

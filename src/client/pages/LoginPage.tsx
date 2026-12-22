import { useState, type FormEvent } from 'react';

interface Props {
  onLogin: (email: string, password: string) => Promise<unknown>;
  onRegister: (name: string, email: string, password: string) => Promise<unknown>;
  onDone: () => void;
}

export function LoginPage({ onLogin, onRegister, onDone }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault(); setError(null);
    try {
      if (mode === 'login') await onLogin(email, password);
      else await onRegister(name, email, password);
      onDone();
    } catch (err) { setError((err as Error).message); }
  }

  return (
    <main className="auth-page">
      <h1>{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
      <form onSubmit={submit}>
        {mode === 'register' && (
          <label>Name<input required value={name} onChange={(e) => setName(e.target.value)} /></label>
        )}
        <label>Email<input required type="email" value={email}
          onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input required type="password" minLength={mode === 'register' ? 10 : 1}
          value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {error && <p role="alert" className="error">{error}</p>}
        <button type="submit" className="primary">{mode === 'login' ? 'Sign in' : 'Create account'}</button>
      </form>
      <button type="button" className="text-button"
        onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'New here? Create an account' : 'Already registered? Sign in'}
      </button>
      <p className="muted">Local demo accounts are listed in the README (fictional seed data).</p>
    </main>
  );
}

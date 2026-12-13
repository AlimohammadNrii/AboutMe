import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useI18n } from '../../lib/i18n';
import { useAuth } from '../../lib/auth';
import { Button, Field, Input } from '../../components/ui/primitives';
import { ApiError } from '../../lib/api';
import { AuthShell } from './AuthShell';

const DEMO = [
  { role: 'Super admin', email: 'admin@nouri.studio', password: 'NouriAdmin2026!' },
  { role: 'Designer', email: 'designer@nouri.studio', password: 'NouriDesign2026!' },
  { role: 'Customer', email: 'client@nouri.studio', password: 'NouriClient2026!' },
];

export default function Login() {
  const { t, fa } = useI18n();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') ?? '/dashboard';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const user = await login(email, password);
      const staff = ['SUPER_ADMIN', 'ADMIN', 'DESIGNER', 'PROJECT_MANAGER'].includes(user.role);
      navigate(next !== '/dashboard' ? next : staff ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err instanceof ApiError && err.code === 'INVALID_CREDENTIALS' ? t('auth.invalid') : t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <h1 className="display text-3xl">{t('auth.signin.title')}</h1>
      <p className="mt-2 text-[13px] text-stone">{t('auth.signin.sub')}</p>
      <form onSubmit={submit} className="mt-8 space-y-5">
        <Field label={t('common.email')} required>
          <Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label={t('common.password')} required>
          <Input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {error && <p className="text-[12px] text-red-800">{error}</p>}
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? t('common.loading') : t('nav.login')}
        </Button>
      </form>
      <div className="mt-4 flex items-center justify-between text-[12px]">
        <Link to="/forgot-password" className="text-stone hover:text-charcoal">
          {t('auth.forgot')}
        </Link>
        <span className="text-stone">
          {t('auth.noAccount')}{' '}
          <Link to="/signup" className="text-charcoal underline underline-offset-4">
            {t('nav.signup')}
          </Link>
        </span>
      </div>

      <div className="mt-10 border border-line bg-cream p-4">
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('auth.demoAccounts')}</p>
        <p className="mt-1 text-[11px] leading-relaxed text-stone">{t('auth.demoHint')}</p>
        <ul className="mt-3 divide-y divide-line">
          {DEMO.map((account) => (
            <li key={account.email}>
              <button
                type="button"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(account.password);
                }}
                className="flex w-full items-center justify-between gap-3 py-2 text-start text-[11px] hover:text-brass"
              >
                <span className="text-charcoal/70">{account.role}</span>
                <span dir="ltr" className="text-stone">
                  {account.email}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[10px] text-stone">
          {fa ? 'برای پر کردن فرم کلیک کنید.' : 'Click a row to fill the form.'}
        </p>
      </div>
    </AuthShell>
  );
}

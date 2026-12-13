import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useI18n } from '../../lib/i18n';
import { useAuth } from '../../lib/auth';
import { Button, Field, Input } from '../../components/ui/primitives';
import { ApiError } from '../../lib/api';
import { AuthShell } from './AuthShell';

export default function Signup() {
  const { t } = useI18n();
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') ?? '/new-project';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await signup(form.name, form.email, form.password);
      navigate(next);
    } catch (err) {
      setError(
        err instanceof ApiError && err.code === 'EMAIL_TAKEN'
          ? t('auth.emailTaken')
          : err instanceof ApiError && err.code === 'INVALID_INPUT'
            ? t('auth.passwordHint')
            : t('common.error'),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <h1 className="display text-3xl">{t('auth.signup.title')}</h1>
      <p className="mt-2 text-[13px] text-stone">{t('auth.signup.sub')}</p>
      <form onSubmit={submit} className="mt-8 space-y-5">
        <Field label={t('common.name')} required>
          <Input required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label={t('common.email')} required>
          <Input
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </Field>
        <Field label={t('common.password')} hint={t('auth.passwordHint')} required>
          <Input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </Field>
        {error && <p className="text-[12px] text-red-800">{error}</p>}
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? t('common.loading') : t('nav.signup')}
        </Button>
      </form>
      <p className="mt-5 text-[12px] text-stone">
        {t('auth.hasAccount')}{' '}
        <Link to="/login" className="text-charcoal underline underline-offset-4">
          {t('nav.login')}
        </Link>
      </p>
    </AuthShell>
  );
}

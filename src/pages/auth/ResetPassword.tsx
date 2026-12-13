import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useI18n } from '../../lib/i18n';
import { post } from '../../lib/api';
import { Button, Field, Input } from '../../components/ui/primitives';
import { AuthShell } from './AuthShell';

export default function ResetPassword() {
  const { t, fa } = useI18n();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password !== confirm) {
      setError(fa ? 'گذرواژه‌ها یکسان نیستند.' : 'Passwords do not match.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await post('/auth/reset', { token, password });
      navigate('/dashboard');
    } catch {
      setError(fa ? 'لینک بازیابی نامعتبر یا منقضی شده است.' : 'This recovery link is invalid or expired.');
    } finally {
      setBusy(false);
    }
  };

  if (!token) {
    return (
      <AuthShell>
        <h1 className="display text-3xl">{fa ? 'لینک نامعتبر' : 'Invalid link'}</h1>
        <Link to="/forgot-password" className="btn btn-primary mt-6 w-full">
          {fa ? 'درخواست لینک جدید' : 'Request a new link'}
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <h1 className="display text-3xl">{fa ? 'گذرواژه جدید' : 'New password'}</h1>
      <form onSubmit={submit} className="mt-8 space-y-5">
        <Field label={t('common.password')} hint={t('auth.passwordHint')} required>
          <Input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Field label={fa ? 'تکرار گذرواژه' : 'Confirm password'} required>
          <Input type="password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
        {error && <p className="text-[12px] text-red-800">{error}</p>}
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? t('common.loading') : t('common.save')}
        </Button>
      </form>
    </AuthShell>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../lib/i18n';
import { post } from '../../lib/api';
import { Button, Field, Input } from '../../components/ui/primitives';
import { AuthShell } from './AuthShell';

export default function ForgotPassword() {
  const { t, fa } = useI18n();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [resetUrl, setResetUrl] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const res = await post<{ resetUrl?: string }>('/auth/forgot', { email });
      setResetUrl(res.resetUrl);
      setSent(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <h1 className="display text-3xl">{fa ? 'بازیابی گذرواژه' : 'Reset your password'}</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-stone">
        {fa
          ? 'ایمیل حساب خود را وارد کنید. لینک بازیابی برای شما صادر می‌شود.'
          : 'Enter your account email and a recovery link will be issued.'}
      </p>
      {sent ? (
        <div className="mt-8 space-y-4 border border-line bg-cream p-5">
          <p className="text-[13px] leading-relaxed text-charcoal/75">
            {fa
              ? 'اگر این ایمیل ثبت شده باشد، لینک بازیابی ساخته شد. سرویس ایمیل به این پروژه متصل نیست، بنابراین لینک فقط در محیط پیش‌نمایش نمایش داده می‌شود و در پنل مدیریت ثبت می‌گردد.'
              : 'If the address exists, a recovery link was created. No email provider is connected to this project, so the link is shown only in the preview environment and recorded for studio admins.'}
          </p>
          {resetUrl && (
            <Link to={resetUrl} className="btn btn-primary w-full">
              {fa ? 'ادامه بازیابی' : 'Continue recovery'}
            </Link>
          )}
          <Link to="/login" className="block text-center text-[12px] text-stone hover:text-charcoal">
            {t('nav.login')}
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-5">
          <Field label={t('common.email')} required>
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? t('common.loading') : fa ? 'ارسال لینک' : 'Send link'}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}

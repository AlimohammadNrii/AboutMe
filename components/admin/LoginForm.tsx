'use client';

import { useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Logo from '../Logo';

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError('');
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data?.error || 'ورود ناموفق بود.');
        return;
      }
      const target = next && next.startsWith('/admin') ? next : '/admin';
      router.replace(target);
      router.refresh();
    } catch {
      setError('ارتباط با سرور برقرار نشد.');
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="admin-login__card" onSubmit={handleSubmit}>
      <Logo name="پنل مدیریت" latinName="SAHEHOLNASAB GROUP" />
      <div>
        <h1>ورود مدیر سایت</h1>
        <p>برای مدیریت پروژه‌ها، خدمات و محتوای سایت، رمز عبور مدیریت را وارد کنید.</p>
      </div>

      <div className="field">
        <label htmlFor="admin-password">رمز عبور</label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          autoFocus
        />
      </div>

      {error ? <p className="admin-error">{error}</p> : null}

      <button type="submit" className="btn btn--dark btn--block" disabled={sending}>
        {sending ? 'در حال بررسی…' : 'ورود به پنل'}
      </button>
    </form>
  );
}

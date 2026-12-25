'use client';

import { useState, type FormEvent } from 'react';
import Icon from './Icon';

type Status = 'idle' | 'sending' | 'ok' | 'error';

export default function ContactForm({ submitLabel, note }: { submitLabel: string; note?: string }) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') || '').trim(),
      phone: String(data.get('phone') || '').trim(),
      subject: String(data.get('subject') || '').trim(),
      body: String(data.get('body') || '').trim(),
    };

    if (payload.name.length < 2) {
      setStatus('error');
      setError('لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }
    if (!/^[0-9\u06F0-\u06F9+\-\s()]{7,}$/.test(payload.phone)) {
      setStatus('error');
      setError('لطفاً یک شماره تماس معتبر وارد کنید.');
      return;
    }

    setStatus('sending');
    setError('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('request failed');
      form.reset();
      setStatus('ok');
    } catch {
      setStatus('error');
      setError('ارسال درخواست ناموفق بود. لطفاً دوباره تلاش کنید.');
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="contact-form__row">
        <div className="field">
          <label htmlFor="contact-name">نام و نام خانوادگی</label>
          <input id="contact-name" name="name" type="text" autoComplete="name" placeholder="مثلاً علی رضایی" required />
        </div>
        <div className="field">
          <label htmlFor="contact-phone">شماره تماس</label>
          <input id="contact-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="۰۹۱۲ ۰۰۰ ۰۰۰۰" required />
        </div>
      </div>

      <div className="field">
        <label htmlFor="contact-subject">موضوع درخواست</label>
        <input id="contact-subject" name="subject" type="text" placeholder="مثلاً مشاوره طراحی و ساخت" />
      </div>

      <div className="field">
        <label htmlFor="contact-body">توضیحات</label>
        <textarea id="contact-body" name="body" placeholder="کمی درباره پروژه یا نیاز خود بنویسید…" />
      </div>

      {status === 'ok' ? (
        <p className="form-status form-status--ok" role="status">
          درخواست شما با موفقیت ثبت شد. به‌زودی با شما تماس می‌گیریم.
        </p>
      ) : null}
      {status === 'error' && error ? (
        <p className="form-status form-status--error" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="btn btn--dark btn--block" disabled={status === 'sending'}>
        {status === 'sending' ? 'در حال ارسال…' : submitLabel}
        <Icon name="arrowLeft" size={18} />
      </button>

      {note ? <p className="form-note">{note}</p> : null}
    </form>
  );
}

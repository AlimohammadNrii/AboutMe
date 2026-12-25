'use client';

import { useRef, useState } from 'react';

export default function ImageField({
  value,
  onChange,
  placeholder = '/images/... یا نشانی تصویر',
}: {
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || 'آپلود تصویر ناموفق بود.');
      onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'آپلود تصویر ناموفق بود.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="editor-image">
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="editor-image__preview" src={value} alt="" />
      ) : (
        <div className="editor-image__preview" aria-hidden="true" />
      )}
      <div className="editor-image__controls">
        <input
          type="text"
          className="admin-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label="نشانی تصویر"
        />
        <div className="editor-image__row">
          <button
            type="button"
            className="admin-btn"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? 'در حال آپلود…' : 'آپلود تصویر'}
          </button>
          {value ? (
            <button type="button" className="admin-btn" onClick={() => onChange('')}>
              حذف تصویر
            </button>
          ) : null}
          <input
            ref={inputRef}
            className="editor-upload-input"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />
        </div>
        {error ? <span className="admin-error">{error}</span> : null}
      </div>
    </div>
  );
}

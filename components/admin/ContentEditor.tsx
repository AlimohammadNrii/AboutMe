'use client';

import { useState } from 'react';
import ImageField from './ImageField';
import { CONTENT_SECTIONS, type FieldDef } from '@/lib/contentSchema';
import type { SiteContent } from '@/lib/types';
import { faNumber } from '@/lib/utils';

function FieldControl({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const id = `field-${field.key}`;

  switch (field.type) {
    case 'text':
      return (
        <div className="field">
          <label htmlFor={id}>{field.label}</label>
          <input
            id={id}
            className="admin-input"
            type="text"
            value={String(value ?? '')}
            placeholder={field.placeholder}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
      );

    case 'textarea':
      return (
        <div className="field">
          <label htmlFor={id}>{field.label}</label>
          <textarea
            id={id}
            value={String(value ?? '')}
            rows={3}
            placeholder={field.placeholder}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
      );

    case 'image':
      return (
        <div className="field">
          <label>{field.label}</label>
          <ImageField value={String(value ?? '')} onChange={(url) => onChange(url)} />
        </div>
      );

    case 'link': {
      const link = (value && typeof value === 'object' ? value : {}) as { label?: string; href?: string };
      return (
        <div className="field">
          <label>{field.label}</label>
          <div className="editor-link">
            <input
              className="admin-input"
              placeholder="متن دکمه"
              aria-label={`${field.label} — متن`}
              value={link.label ?? ''}
              onChange={(event) => onChange({ ...link, label: event.target.value })}
            />
            <input
              className="admin-input"
              placeholder="/contact"
              dir="ltr"
              aria-label={`${field.label} — نشانی`}
              value={link.href ?? ''}
              onChange={(event) => onChange({ ...link, href: event.target.value })}
            />
          </div>
        </div>
      );
    }

    case 'stringList': {
      const list = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="field">
          <label>{field.label}</label>
          <div className="editor-list">
            {list.map((item, index) => (
              <div className="editor-list__item" key={index}>
                <div className="editor-list__item-head">
                  <span>مورد {faNumber(index + 1)}</span>
                  <button
                    type="button"
                    className="admin-btn admin-btn--danger"
                    onClick={() => onChange(list.filter((_, i) => i !== index))}
                  >
                    حذف
                  </button>
                </div>
                <textarea
                  value={item}
                  rows={3}
                  onChange={(event) => onChange(list.map((entry, i) => (i === index ? event.target.value : entry)))}
                />
              </div>
            ))}
            <button type="button" className="admin-btn editor-list__add" onClick={() => onChange([...list, ''])}>
              + افزودن مورد
            </button>
          </div>
        </div>
      );
    }

    case 'list': {
      const list = Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
      return (
        <div className="field">
          <label>{field.label}</label>
          <div className="editor-list">
            {list.map((item, index) => (
              <div className="editor-list__item" key={index}>
                <div className="editor-list__item-head">
                  <span>
                    {field.itemLabelKey && item[field.itemLabelKey]
                      ? String(item[field.itemLabelKey])
                      : `مورد ${faNumber(index + 1)}`}
                  </span>
                  <button
                    type="button"
                    className="admin-btn admin-btn--danger"
                    onClick={() => onChange(list.filter((_, i) => i !== index))}
                  >
                    حذف
                  </button>
                </div>
                {(field.itemFields ?? []).map((subField) => (
                  <FieldControl
                    key={subField.key}
                    field={subField}
                    value={item[subField.key]}
                    onChange={(next) =>
                      onChange(list.map((entry, i) => (i === index ? { ...entry, [subField.key]: next } : entry)))
                    }
                  />
                ))}
              </div>
            ))}
            <button
              type="button"
              className="admin-btn editor-list__add"
              onClick={() =>
                onChange([
                  ...list,
                  field.itemFields
                    ? Object.fromEntries(field.itemFields.map((subField) => [subField.key, '']))
                    : {},
                ])
              }
            >
              + افزودن مورد
            </button>
          </div>
        </div>
      );
    }

    case 'select':
      return (
        <div className="field">
          <label htmlFor={id}>{field.label}</label>
          <select id={id} value={String(value ?? '')} onChange={(event) => onChange(event.target.value)}>
            {(field.options ?? []).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      );

    default:
      return null;
  }
}

export default function ContentEditor({ initial }: { initial: SiteContent }) {
  const [content, setContent] = useState<SiteContent>(initial);
  const [activeKey, setActiveKey] = useState(CONTENT_SECTIONS[0].key);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const section = CONTENT_SECTIONS.find((item) => item.key === activeKey) ?? CONTENT_SECTIONS[0];
  const sectionValue = content[section.key] as unknown as Record<string, unknown>;

  function updateField(key: string, value: unknown) {
    setContent(
      (previous) =>
        ({
          ...previous,
          [section.key]: { ...(previous[section.key] as unknown as object), [key]: value },
        }) as SiteContent
    );
    setMessage(null);
  }

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/content/${section.key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content[section.key]),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || 'ذخیره تغییرات ناموفق بود.');
      setMessage({ type: 'ok', text: 'تغییرات این بخش ذخیره شد و در سایت اعمال می‌شود.' });
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'ذخیره تغییرات ناموفق بود.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="editor-layout">
      <div className="editor-tabs" role="tablist" aria-label="بخش‌های محتوا">
        {CONTENT_SECTIONS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={item.key === section.key}
            className={item.key === section.key ? 'is-active' : ''}
            onClick={() => {
              setActiveKey(item.key);
              setMessage(null);
            }}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div className="editor-panel">
        <h2 className="editor-panel__title">{section.title}</h2>
        {section.description ? <p className="editor-panel__desc">{section.description}</p> : null}

        {section.fields.map((field) => (
          <FieldControl
            key={field.key}
            field={field}
            value={sectionValue?.[field.key]}
            onChange={(value) => updateField(field.key, value)}
          />
        ))}

        {message ? (
          <p className={message.type === 'ok' ? 'admin-success' : 'admin-error'} role="status">
            {message.text}
          </p>
        ) : null}

        <div className="admin-form__actions">
          <button type="button" className="admin-btn admin-btn--dark" onClick={save} disabled={saving}>
            {saving ? 'در حال ذخیره…' : 'ذخیره این بخش'}
          </button>
        </div>
      </div>
    </div>
  );
}

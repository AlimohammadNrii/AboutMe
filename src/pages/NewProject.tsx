import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { post, put } from '../lib/api';
import { Button, Field, Input, Select, Textarea, cx } from '../components/ui/primitives';
import { DESIGN_STYLES, PROPERTY_TYPES, ROOM_CATEGORIES, ROOM_TYPES, UNITS } from '../data/rooms';
import { defaultRoom } from '../studio/placement';
import type { Room } from '../lib/types';

const STEPS = ['wizard.step1', 'wizard.step2', 'wizard.step3'] as const;

export default function NewProject() {
  const { t, fa } = useI18n();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>(['living', 'master-bedroom', 'kitchen-open']);
  const [form, setForm] = useState({
    name: '',
    propertyType: 'apartment',
    totalArea: 75,
    floors: 1,
    unit: 'm',
    style: 'modern-warm',
    country: '',
    city: '',
    description: '',
  });

  useEffect(() => {
    if (!loading && !user) navigate('/login?next=/new-project', { replace: true });
  }, [loading, user, navigate]);

  const rooms = useMemo(() => {
    let x = 0;
    let z = 0;
    let rowDepth = 0;
    return selected.map((key) => {
      const template = ROOM_TYPES.find((r) => r.key === key) ?? ROOM_TYPES[0];
      if (x + template.w > 14) {
        x = 0;
        z += rowDepth + 0.8;
        rowDepth = 0;
      }
      const room = defaultRoom({
        name: fa ? template.fa : template.en,
        type: template.key,
        width: template.w,
        depth: template.d,
        ox: x,
        oz: z,
      });
      x += template.w + 0.8;
      rowDepth = Math.max(rowDepth, template.d);
      return room;
    });
  }, [selected, fa]);

  const createProject = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await post<{ project: { id: string } }>('/projects', {
        ...form,
        name: form.name || (fa ? 'پروژه بدون نام' : 'Untitled project'),
      });
      setProjectId(res.project.id);
      setStep(1);
    } catch {
      setError(t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  const finish = async () => {
    if (!projectId) return;
    setBusy(true);
    try {
      await put(`/projects/${projectId}/state`, { rooms: rooms as Room[], placements: [] });
      navigate(`/studio/${projectId}`);
    } catch {
      setError(t('common.error'));
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory">
      <div className="border-b border-line">
        <div className="container-x flex h-16 items-center justify-between">
          <Link to="/" className="font-display text-lg tracking-[0.22em]">
            NOURI
          </Link>
          <Link to="/dashboard" className="text-[11px] uppercase tracking-[0.14em] text-stone hover:text-charcoal">
            {t('nav.dashboard')}
          </Link>
        </div>
      </div>

      <div className="container-x max-w-4xl py-10">
        <div className="flex items-center gap-3">
          {STEPS.map((key, index) => (
            <div key={key} className="flex flex-1 items-center gap-3">
              <span
                className={cx(
                  'flex h-7 w-7 items-center justify-center border text-[11px]',
                  index < step
                    ? 'border-charcoal bg-charcoal text-ivory'
                    : index === step
                      ? 'border-charcoal text-charcoal'
                      : 'border-line text-stone',
                )}
              >
                {index < step ? <Check size={12} /> : index + 1}
              </span>
              <span className={cx('text-[11px] uppercase tracking-[0.14em]', index === step ? 'text-charcoal' : 'text-stone')}>
                {t(key)}
              </span>
              {index < STEPS.length - 1 && <span className="h-px flex-1 bg-line" />}
            </div>
          ))}
        </div>

        {step === 0 && (
          <div className="mt-10">
            <h1 className="display h2">{fa ? 'پروژه جدید' : 'New project'}</h1>
            <p className="lede mt-3 max-w-xl">
              {fa
                ? 'اول ملک را تعریف کنید. سپس اتاق‌ها را اضافه می‌کنید و ابعاد دقیق را وارد می‌کنید.'
                : 'Define the property first. Next you will add rooms and enter their exact dimensions.'}
            </p>
            <form
              className="mt-8 grid gap-5 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                void createProject();
              }}
            >
              <Field label={t('wizard.projectName')} required className="sm:col-span-2">
                <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Field>
              <Field label={t('wizard.propertyType')}>
                <Select value={form.propertyType} onChange={(e) => setForm({ ...form, propertyType: e.target.value })}>
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type.key} value={type.key}>
                      {fa ? type.fa : type.en}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={t('wizard.style')}>
                <Select value={form.style} onChange={(e) => setForm({ ...form, style: e.target.value })}>
                  {DESIGN_STYLES.map((style) => (
                    <option key={style.key} value={style.key}>
                      {fa ? style.fa : style.en}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={`${t('wizard.totalArea')} (m²)`}>
                <Input
                  type="number"
                  min={10}
                  value={form.totalArea}
                  onChange={(e) => setForm({ ...form, totalArea: Number(e.target.value) })}
                />
              </Field>
              <Field label={t('wizard.floors')}>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  value={form.floors}
                  onChange={(e) => setForm({ ...form, floors: Number(e.target.value) })}
                />
              </Field>
              <Field label={t('wizard.unit')}>
                <Select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
                  {UNITS.map((unit) => (
                    <option key={unit.key} value={unit.key}>
                      {fa ? unit.fa : unit.en}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={t('wizard.country')}>
                <Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
              </Field>
              <Field label={t('wizard.city')}>
                <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </Field>
              <Field label={t('wizard.description')} className="sm:col-span-2">
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </Field>
              {error && <p className="text-[12px] text-red-800 sm:col-span-2">{error}</p>}
              <div className="sm:col-span-2">
                <Button type="submit" disabled={busy}>
                  {busy ? t('common.loading') : t('wizard.createProject')}
                  <ArrowRight size={14} className="rtl:rotate-180" />
                </Button>
              </div>
            </form>
          </div>
        )}

        {step === 1 && (
          <div className="mt-10">
            <h1 className="display h2">{t('wizard.addRooms')}</h1>
            <p className="lede mt-3 max-w-xl">{t('wizard.roomsHint')}</p>

            <div className="mt-6 flex items-center justify-between border-y border-line py-3">
              <p className="text-[12px]">
                {selected.length} {fa ? 'اتاق انتخاب شده' : 'rooms selected'}
              </p>
              <button
                className="text-[11px] text-stone hover:text-charcoal"
                onClick={() => setSelected(ROOM_TYPES.map((r) => r.key))}
              >
                {fa ? 'انتخاب همه' : 'Select all'}
              </button>
            </div>

            <div className="mt-6 space-y-6">
              {ROOM_CATEGORIES.map((category) => (
                <div key={category.key}>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? category.fa : category.en}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ROOM_TYPES.filter((r) => r.category === category.key).map((room) => {
                      const active = selected.includes(room.key);
                      return (
                        <button
                          key={room.key}
                          onClick={() =>
                            setSelected((prev) => (active ? prev.filter((k) => k !== room.key) : [...prev, room.key]))
                          }
                          className={cx('chip', active && 'chip-active')}
                        >
                          {fa ? room.fa : room.en}
                          <span className="text-[9px] opacity-60" dir="ltr">
                            {room.w}×{room.d}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {error && <p className="mt-4 text-[12px] text-red-800">{error}</p>}
            <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
              <button className="text-[11px] text-stone hover:text-charcoal" onClick={() => setStep(0)}>
                ← {t('common.back')}
              </button>
              <Button onClick={finish} disabled={busy || !selected.length}>
                {busy ? t('common.loading') : t('wizard.openStudio')}
                <ArrowRight size={14} className="rtl:rotate-180" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

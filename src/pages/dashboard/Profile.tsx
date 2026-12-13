import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Upload } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useAuth } from '../../lib/auth';
import { patch, post, uploadFile } from '../../lib/api';
import {
  Button,
  Field,
  Input,
  SectionHeading,
  Spinner,
  Textarea,
} from '../../components/ui/primitives';

export default function Profile() {
  const { t, fa } = useI18n();
  const { user, loading, refresh, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', phone: '', company: '', city: '', country: '', bio: '' });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [passwords, setPasswords] = useState({ current: '', next: '' });
  const [changing, setChanging] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name ?? '',
      phone: user.profile?.phone ?? '',
      company: user.profile?.company ?? '',
      city: user.profile?.city ?? '',
      country: user.profile?.country ?? '',
      bio: user.profile?.bio ?? '',
    });
  }, [user]);

  const initials =
    user?.name
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') ?? '';

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setProfileError(null);
    try {
      await patch('/auth/profile', form);
      await refresh();
      setSavedMsg(fa ? 'پروفایل ذخیره شد.' : 'Profile saved.');
    } catch {
      setProfileError(t('common.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const uploadAvatar = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const uploaded = await uploadFile(file);
      await patch('/auth/profile', { avatarUrl: uploaded.url });
      await refresh();
    } catch {
      setUploadError(fa ? 'بارگذاری تصویر ناموفق بود.' : 'The upload failed — please try again.');
    } finally {
      setUploading(false);
    }
  };

  const changePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setChanging(true);
    setPasswordMsg(null);
    setPasswordError(null);
    try {
      await post('/auth/change-password', passwords);
      setPasswords({ current: '', next: '' });
      setPasswordMsg(fa ? 'گذرواژه به‌روزرسانی شد.' : 'Password updated.');
    } catch (err) {
      const code = err instanceof Error ? err.message : 'NETWORK_ERROR';
      setPasswordError(
        code === 'INVALID_CREDENTIALS'
          ? fa
            ? 'گذرواژه فعلی نادرست است.'
            : 'The current password is incorrect.'
          : code === 'INVALID_INPUT'
            ? fa
              ? 'گذرواژه جدید باید حداقل ۸ کاراکتر باشد.'
              : 'The new password must be at least 8 characters.'
            : t('common.error'),
      );
    } finally {
      setChanging(false);
    }
  };

  const signOut = async () => {
    await logout();
    navigate('/');
  };

  if (loading && !user) return <Spinner label={t('common.loading')} />;
  if (!user) return null;

  return (
    <div className="space-y-16">
      <section className="flex flex-col gap-8 border-b border-line pb-12 sm:flex-row sm:items-center">
        <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden border border-line bg-cream">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
          ) : (
            <span className="display text-2xl text-charcoal/70">{initials || 'N'}</span>
          )}
        </span>
        <div className="min-w-0">
          <p className="eyebrow">{t('dash.profile')}</p>
          <h2 className="display mt-3 text-3xl">{user.name}</h2>
          <p className="mt-2 text-[13px] text-stone" dir="ltr">
            {user.email}
          </p>
          {uploadError && <p className="mt-3 text-[12px] text-red-900">{uploadError}</p>}
        </div>
        <label className="flex cursor-pointer items-center gap-3 border border-dashed border-line bg-cream px-4 py-3 text-[12px] text-stone transition-colors hover:border-charcoal/40 sm:ms-auto sm:self-center">
          <Upload size={15} />
          {uploading ? t('common.loading') : fa ? 'تصویر پروفایل جدید' : 'Upload new avatar'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => void uploadAvatar(event.target.files)}
          />
        </label>
      </section>

      <section>
        <SectionHeading
          eyebrow={fa ? 'اطلاعات حساب' : 'Account details'}
          title={fa ? 'پروفایل من' : 'My profile'}
          body={fa
            ? 'این اطلاعات برای هماهنگی جلسات و مکاتبات استودیو استفاده می‌شود.'
            : 'The studio uses these details to coordinate sessions and correspondence.'}
        />
        <form onSubmit={saveProfile} className="mt-8 max-w-2xl space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t('common.name')} required>
              <Input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </Field>
            <Field label={t('common.phone')}>
              <Input dir="ltr" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
            </Field>
            <Field label={fa ? 'شرکت' : 'Company'}>
              <Input value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} />
            </Field>
            <Field label={t('wizard.city')}>
              <Input value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} />
            </Field>
            <Field label={t('wizard.country')}>
              <Input value={form.country} onChange={(event) => setForm({ ...form, country: event.target.value })} />
            </Field>
          </div>
          <Field label={fa ? 'درباره من' : 'Bio'}>
            <Textarea value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} />
          </Field>
          {savedMsg && <p className="text-[12px] text-emerald-800">{savedMsg}</p>}
          {profileError && <p className="text-[12px] text-red-900">{profileError}</p>}
          <Button type="submit" disabled={saving}>
            {saving ? t('common.saving') : t('common.save')}
          </Button>
        </form>
      </section>

      <section className="grid gap-14 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow={fa ? 'امنیت' : 'Security'} title={fa ? 'تغییر گذرواژه' : 'Change password'} />
          <form onSubmit={changePassword} className="mt-8 space-y-5">
            <Field label={fa ? 'گذرواژه فعلی' : 'Current password'} required>
              <Input
                type="password"
                required
                value={passwords.current}
                onChange={(event) => setPasswords({ ...passwords, current: event.target.value })}
              />
            </Field>
            <Field label={fa ? 'گذرواژه جدید' : 'New password'} required hint={t('auth.passwordHint')}>
              <Input
                type="password"
                required
                minLength={8}
                value={passwords.next}
                onChange={(event) => setPasswords({ ...passwords, next: event.target.value })}
              />
            </Field>
            {passwordMsg && <p className="text-[12px] text-emerald-800">{passwordMsg}</p>}
            {passwordError && <p className="text-[12px] text-red-900">{passwordError}</p>}
            <Button type="submit" disabled={changing}>
              {changing ? t('common.saving') : fa ? 'به‌روزرسانی گذرواژه' : 'Update password'}
            </Button>
          </form>
        </div>

        <div>
          <SectionHeading eyebrow={fa ? 'نشست' : 'Session'} title={fa ? 'خروج از حساب' : 'Sign out'} />
          <p className="lede mt-6 max-w-md">
            {fa
              ? 'با خروج، نشست شما بسته می‌شود؛ هر زمان می‌توانید دوباره وارد شوید.'
              : 'Signing out closes your session on this device; you can sign back in any time.'}
          </p>
          <Button variant="ghost" className="mt-6" onClick={() => void signOut()}>
            <LogOut size={14} />
            {t('nav.logout')}
          </Button>
        </div>
      </section>
    </div>
  );
}

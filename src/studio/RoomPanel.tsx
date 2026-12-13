import { useRef, useState } from 'react';
import { ImageUp, Plus, Trash2 } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useStudio } from './store';
import { roomArea, roomBounds } from './placement';
import { ROOM_CATEGORIES, ROOM_TYPES, roomType } from '../data/rooms';
import { formatArea, formatLength } from '../lib/format';
import { uploadFile } from '../lib/api';
import { Button, Field, Input, Select, cx } from '../components/ui/primitives';

export function RoomPanel() {
  const { fa, t } = useI18n();
  const { rooms, activeRoomId, setActiveRoom, addRoom, deleteRoom, planImage, setPlanImage, commit, project } =
    useStudio();
  const [adding, setAdding] = useState(false);
  const [type, setType] = useState('living');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const uploadPlan = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const result = await uploadFile(file);
      setPlanImage({ url: result.url, width: 8, x: 0, z: 0, opacity: 0.45 });
      if (project) {
        await fetch(`/api/projects/${project.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ planImage: result.url, planScale: 8, planX: 0, planZ: 0, planOpacity: 0.45 }),
        });
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="thin-scrollbar flex h-full flex-col overflow-y-auto">
      <div className="border-b border-line p-3">
        <div className="flex items-center justify-between">
          <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.rooms')}</p>
          <button className="studio-btn" onClick={() => setAdding((v) => !v)}>
            <Plus size={11} />
            {t('studio.addRoom')}
          </button>
        </div>

        {adding && (
          <div className="mt-2 border border-line bg-ivory p-2">
            <Select value={type} onChange={(e) => setType(e.target.value)} className="!py-1.5 !text-[11px]">
              {ROOM_CATEGORIES.map((category) => (
                <optgroup key={category.key} label={fa ? category.fa : category.en}>
                  {ROOM_TYPES.filter((r) => r.category === category.key).map((room) => (
                    <option key={room.key} value={room.key}>
                      {fa ? room.fa : room.en}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Select>
            <Button
              size="sm"
              className="mt-2 w-full"
              onClick={() => {
                const template = roomType(type);
                addRoom({
                  name: fa ? template.fa : template.en,
                  type: template.key,
                  width: template.w,
                  depth: template.d,
                });
                setAdding(false);
              }}
            >
              {t('common.add')}
            </Button>
          </div>
        )}
      </div>

      <div className="border-b border-line p-2">
        {rooms.map((room) => {
          const active = room.id === activeRoomId;
          const bounds = roomBounds(room);
          return (
            <div
              key={room.id}
              className={cx(
                'group mb-1 flex items-center justify-between gap-2 border px-2 py-2 transition-colors',
                active ? 'border-charcoal bg-sand/60' : 'border-transparent hover:border-line',
              )}
            >
              <button className="min-w-0 flex-1 text-start" onClick={() => setActiveRoom(room.id)}>
                <p className="truncate text-[12px] font-medium">{room.name}</p>
                <p className="text-[10px] text-stone">
                  {formatArea(roomArea(room), fa)} · {formatLength(bounds.width, 'm', fa)} × {formatLength(bounds.depth, 'm', fa)}
                </p>
              </button>
              <button
                onClick={() => {
                  if (rooms.length <= 1) return;
                  if (confirm(fa ? 'این اتاق و همه اشیای آن حذف شود؟' : 'Delete this room and everything in it?'))
                    deleteRoom(room.id);
                }}
                className="text-stone opacity-0 transition-opacity hover:text-red-800 group-hover:opacity-100"
                title={t('common.delete')}
              >
                <Trash2 size={12} />
              </button>
            </div>
          );
        })}
      </div>

      <div className="p-3">
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.backgroundPlan')}</p>
        <p className="mt-1 text-[10px] leading-relaxed text-stone">
          {fa
            ? 'پلان JPG/PNG/PDF خود را بارگذاری کنید، عرض واقعی آن را وارد کنید و مرز اتاق‌ها را روی آن ترسیم کنید.'
            : 'Upload a JPG/PNG/PDF plan, enter its real width, then trace the room boundaries over it.'}
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,application/pdf"
          className="hidden"
          onChange={(e) => uploadPlan(e.target.files?.[0])}
        />
        <Button size="sm" variant="quiet" className="mt-2 w-full" onClick={() => fileRef.current?.click()}>
          <ImageUp size={12} />
          {uploading ? t('common.loading') : t('studio.uploadPlan')}
        </Button>

        {planImage && (
          <div className="mt-3 space-y-2 border border-line bg-ivory p-2">
            <img src={planImage.url} alt="floor plan" className="max-h-24 w-full border border-line object-contain" />
            <Field label={`${fa ? 'عرض واقعی' : 'Real width'} (m)`}>
              <Input
                type="number"
                step={0.1}
                min={1}
                value={planImage.width}
                onChange={(e) => setPlanImage({ ...planImage, width: Number(e.target.value) || 1 })}
                className="!py-1.5 !text-[11px]"
              />
            </Field>
            <Field label={`${t('studio.opacity')} ${Math.round(planImage.opacity * 100)}%`}>
              <input
                type="range"
                min={0.1}
                max={0.9}
                step={0.05}
                value={planImage.opacity}
                onChange={(e) => setPlanImage({ ...planImage, opacity: Number(e.target.value) })}
                className="w-full accent-charcoal"
              />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="X (m)">
                <Input
                  type="number"
                  step={0.1}
                  value={planImage.x}
                  onChange={(e) => setPlanImage({ ...planImage, x: Number(e.target.value) })}
                  className="!py-1.5 !text-[11px]"
                />
              </Field>
              <Field label="Z (m)">
                <Input
                  type="number"
                  step={0.1}
                  value={planImage.z}
                  onChange={(e) => setPlanImage({ ...planImage, z: Number(e.target.value) })}
                  className="!py-1.5 !text-[11px]"
                />
              </Field>
            </div>
            <button
              className="text-[10px] text-red-800 hover:underline"
              onClick={() => {
                setPlanImage(null);
                if (project) {
                  fetch(`/api/projects/${project.id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ planImage: null }),
                  });
                }
              }}
            >
              {fa ? 'حذف پلان پس‌زمینه' : 'Remove background plan'}
            </button>
          </div>
        )}

        <div className="mt-4 border-t border-line pt-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.help')}</p>
        </div>
        <button
          className="mt-2 text-[10px] text-stone hover:text-charcoal"
          onClick={() =>
            commit((draft) => {
              draft.placements = draft.placements.filter((p) => p.roomId !== activeRoomId);
            })
          }
        >
          {fa ? 'پاک کردن اشیای این اتاق' : 'Clear objects in this room'}
        </button>
      </div>
    </div>
  );
}

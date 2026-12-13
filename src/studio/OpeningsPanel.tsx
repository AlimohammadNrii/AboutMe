import { Plus, Trash2 } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useStudio } from './store';
import { wallsOf } from '../lib/geometry';
import { Field, Input, cx } from '../components/ui/primitives';
import { uid } from '../lib/format';

export function OpeningsPanel() {
  const { fa, t } = useI18n();
  const { rooms, activeRoomId, updateRoom, setTool, tool } = useStudio();
  const room = rooms.find((r) => r.id === activeRoomId);
  if (!room) return <p className="p-4 text-[11px] text-stone">{t('studio.needRoom')}</p>;
  const segments = wallsOf(room.points);

  return (
    <div className="thin-scrollbar h-full overflow-y-auto p-3">
      <p className="text-[10px] leading-relaxed text-stone">
        {fa
          ? 'ابزار در یا پنجره را انتخاب کنید و روی دیوار کلیک کنید، یا از دکمه‌های زیر استفاده کنید.'
          : 'Pick the door or window tool and click a wall, or use the buttons below.'}
      </p>
      <div className="mt-2 flex gap-1">
        <button className={cx('studio-btn flex-1', tool === 'door' && 'studio-btn-active')} onClick={() => setTool('door')}>
          <Plus size={11} /> {t('studio.toolDoor')}
        </button>
        <button className={cx('studio-btn flex-1', tool === 'window' && 'studio-btn-active')} onClick={() => setTool('window')}>
          <Plus size={11} /> {t('studio.toolWindow')}
        </button>
      </div>

      <div className="mt-4">
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? 'درها' : 'Doors'}</p>
        <div className="mt-2 space-y-2">
          {room.doors.map((door) => (
            <div key={door.id} className="border border-line bg-ivory p-2">
              <div className="flex items-center justify-between">
                <p className="text-[10px] text-charcoal/60">
                  {fa ? 'دیوار' : 'Wall'} {door.edge + 1}
                </p>
                <button
                  className="text-stone hover:text-red-800"
                  onClick={() => updateRoom(room.id, { doors: room.doors.filter((d) => d.id !== door.id) })}
                >
                  <Trash2 size={11} />
                </button>
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1">
                <Field label={t('studio.width')}>
                  <Input
                    type="number"
                    step={0.05}
                    min={0.5}
                    max={3}
                    value={door.width}
                    onChange={(e) =>
                      updateRoom(room.id, {
                        doors: room.doors.map((d) => (d.id === door.id ? { ...d, width: Number(e.target.value) } : d)),
                      })
                    }
                    className="!px-1.5 !py-1 !text-[10px]"
                  />
                </Field>
                <Field label={t('studio.height')}>
                  <Input
                    type="number"
                    step={0.05}
                    min={1.6}
                    max={2.6}
                    value={door.height}
                    onChange={(e) =>
                      updateRoom(room.id, {
                        doors: room.doors.map((d) => (d.id === door.id ? { ...d, height: Number(e.target.value) } : d)),
                      })
                    }
                    className="!px-1.5 !py-1 !text-[10px]"
                  />
                </Field>
                <Field label={fa ? 'موقعیت' : 'Offset'}>
                  <Input
                    type="number"
                    step={0.1}
                    value={Number(door.offset.toFixed(2))}
                    onChange={(e) =>
                      updateRoom(room.id, {
                        doors: room.doors.map((d) => (d.id === door.id ? { ...d, offset: Number(e.target.value) } : d)),
                      })
                    }
                    className="!px-1.5 !py-1 !text-[10px]"
                  />
                </Field>
              </div>
            </div>
          ))}
          {!room.doors.length && <p className="text-[10px] text-stone">{t('common.none')}</p>}
        </div>
      </div>

      <div className="mt-4">
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? 'پنجره‌ها' : 'Windows'}</p>
        <div className="mt-2 space-y-2">
          {room.windows.map((win) => (
            <div key={win.id} className="border border-line bg-ivory p-2">
              <div className="flex items-center justify-between">
                <p className="text-[10px] text-charcoal/60">
                  {fa ? 'دیوار' : 'Wall'} {win.edge + 1}
                </p>
                <button
                  className="text-stone hover:text-red-800"
                  onClick={() => updateRoom(room.id, { windows: room.windows.filter((w) => w.id !== win.id) })}
                >
                  <Trash2 size={11} />
                </button>
              </div>
              <div className="mt-1.5 grid grid-cols-4 gap-1">
                <Field label={t('studio.width')}>
                  <Input
                    type="number"
                    step={0.1}
                    min={0.4}
                    value={win.width}
                    onChange={(e) =>
                      updateRoom(room.id, {
                        windows: room.windows.map((w) => (w.id === win.id ? { ...w, width: Number(e.target.value) } : w)),
                      })
                    }
                    className="!px-1.5 !py-1 !text-[10px]"
                  />
                </Field>
                <Field label={t('studio.height')}>
                  <Input
                    type="number"
                    step={0.1}
                    min={0.4}
                    value={win.height}
                    onChange={(e) =>
                      updateRoom(room.id, {
                        windows: room.windows.map((w) => (w.id === win.id ? { ...w, height: Number(e.target.value) } : w)),
                      })
                    }
                    className="!px-1.5 !py-1 !text-[10px]"
                  />
                </Field>
                <Field label={fa ? 'آستانه' : 'Sill'}>
                  <Input
                    type="number"
                    step={0.1}
                    min={0}
                    value={win.sill}
                    onChange={(e) =>
                      updateRoom(room.id, {
                        windows: room.windows.map((w) => (w.id === win.id ? { ...w, sill: Number(e.target.value) } : w)),
                      })
                    }
                    className="!px-1.5 !py-1 !text-[10px]"
                  />
                </Field>
                <Field label={fa ? 'موقعیت' : 'Offset'}>
                  <Input
                    type="number"
                    step={0.1}
                    value={Number(win.offset.toFixed(2))}
                    onChange={(e) =>
                      updateRoom(room.id, {
                        windows: room.windows.map((w) => (w.id === win.id ? { ...w, offset: Number(e.target.value) } : w)),
                      })
                    }
                    className="!px-1.5 !py-1 !text-[10px]"
                  />
                </Field>
              </div>
            </div>
          ))}
          {!room.windows.length && <p className="text-[10px] text-stone">{t('common.none')}</p>}
        </div>
      </div>

      <button
        className="studio-btn mt-4 w-full"
        onClick={() =>
          updateRoom(room.id, {
            doors: [
              ...room.doors,
              { id: uid('door'), edge: 0, offset: segments[0]?.length / 2 || 0.5, width: 0.9, height: 2.1, swing: 'in' },
            ],
          })
        }
      >
        <Plus size={11} /> {fa ? 'افزودن در به دیوار اول' : 'Add door to first wall'}
      </button>
      <button
        className="studio-btn mt-1 w-full"
        onClick={() =>
          updateRoom(room.id, {
            windows: [
              ...room.windows,
              {
                id: uid('win'),
                edge: 0,
                offset: segments[0]?.length / 2 || 0.5,
                width: Math.min(1.6, (segments[0]?.length ?? 2) * 0.5),
                height: 1.4,
                sill: 0.9,
              },
            ],
          })
        }
      >
        <Plus size={11} /> {fa ? 'افزودن پنجره به دیوار اول' : 'Add window to first wall'}
      </button>
    </div>
  );
}

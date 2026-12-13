import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useStudio } from './store';
import { buildProposal, placeProposal, type Proposal } from './design-engine';
import { PRODUCTS } from '../data/catalog';
import { ProductThumb } from './three/ProductThumb';
import { Button } from '../components/ui/primitives';
import { formatPrice, parseList } from '../lib/format';
import { roomBounds } from './placement';

export function AssistantPanel() {
  const { fa, t } = useI18n();
  const { rooms, activeRoomId, addPlacements, updateRoom } = useStudio();
  const room = rooms.find((r) => r.id === activeRoomId);
  const [brief, setBrief] = useState('');
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [applied, setApplied] = useState(false);

  if (!room) return <p className="p-4 text-[11px] text-stone">{t('studio.needRoom')}</p>;
  const bounds = roomBounds(room);

  const example = fa
    ? `یک ${room.name} ${bounds.width.toFixed(1)} در ${bounds.depth.toFixed(1)} متر با سبک مینیمال گرم، مبل بژ بزرگ، تلویزیون ۶۵ اینچ، مبلمان گردو و نور غیرمستقیم طراحی کن.`
    : `Design a warm minimalist ${room.name.toLowerCase()} of ${bounds.width.toFixed(1)} by ${bounds.depth.toFixed(1)} m with a large beige sofa, a 65-inch television, walnut furniture and indirect lighting.`;

  const analyze = () => {
    setProposal(buildProposal(room, brief || example, fa));
    setApplied(false);
  };

  const apply = () => {
    if (!proposal) return;
    const placements = placeProposal(room, proposal);
    addPlacements(room.id, placements);
    updateRoom(room.id, {
      floorMaterial: proposal.materials.floor,
      wallMaterial: proposal.materials.wall,
      lighting: proposal.lighting,
    });
    setApplied(true);
  };

  return (
    <div className="thin-scrollbar h-full overflow-y-auto">
      <div className="border-b border-line p-3">
        <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-stone">
          <Sparkles size={11} className="text-brass" /> {t('studio.assistantTitle')}
        </p>
        <p className="mt-1 text-[10px] leading-relaxed text-stone">{t('studio.assistantHint')}</p>
        <textarea
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          placeholder={example}
          className="input mt-2 min-h-[92px] !text-[11px]"
        />
        <div className="mt-2 flex gap-1">
          <Button size="sm" className="flex-1" onClick={analyze}>
            {fa ? 'تحلیل و پیشنهاد' : 'Analyse & propose'}
          </Button>
          <Button size="sm" variant="quiet" onClick={() => setBrief(example)}>
            {fa ? 'نمونه' : 'Example'}
          </Button>
        </div>
      </div>

      {proposal && (
        <div className="space-y-3 p-3">
          <div>
            <p className="text-[13px] font-medium">{fa ? proposal.titleFa : proposal.title}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-charcoal/65">
              {fa ? proposal.summaryFa : proposal.summary}
            </p>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.palette')}</p>
            <div className="mt-1.5 flex gap-1">
              {proposal.palette.map((color) => (
                <span key={color} className="h-7 flex-1 border border-charcoal/5" style={{ background: color }} title={color} />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.furnitureList')}</p>
            {proposal.items.map((item) => {
              const product = PRODUCTS.find((p) => p.id === item.productId);
              if (!product) return null;
              return (
                <div key={item.productId} className="flex gap-2 border border-line bg-ivory p-1.5">
                  <ProductThumb
                    kind={product.procedural}
                    width={product.width}
                    height={product.height}
                    depth={product.depth}
                    colors={parseList<string>(product.colors)}
                    material={product.material}
                    className="h-12 w-14 shrink-0 object-contain"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-medium">
                      {fa ? product.nameFa : product.name}
                      {item.qty > 1 && <span className="ms-1 text-stone">×{item.qty}</span>}
                    </p>
                    <p className="text-[9px] leading-snug text-stone">{fa ? item.reasonFa : item.reason}</p>
                    <p className="text-[10px] text-charcoal/70">{formatPrice(product.price * item.qty, fa)}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-line pt-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-stone">{t('studio.budget')}</span>
              <span className="font-medium">{formatPrice(proposal.budget, fa)}</span>
            </div>
            {proposal.budgetTarget && (
              <p className="text-[10px] text-stone">
                {fa ? 'سقف بودجه' : 'Budget cap'}: {formatPrice(proposal.budgetTarget, fa)}
              </p>
            )}
          </div>

          <ul className="space-y-1 border-t border-line pt-2">
            {(fa ? proposal.notesFa : proposal.notes).map((note) => (
              <li key={note} className="flex gap-1.5 text-[10px] leading-relaxed text-charcoal/60">
                <span className="text-brass">—</span>
                {note}
              </li>
            ))}
          </ul>

          <div className="flex gap-1">
            <Button size="sm" className="flex-1" onClick={apply} disabled={applied}>
              {applied ? t('studio.assistantApplied') : t('studio.assistantApply')}
            </Button>
            <Button size="sm" variant="quiet" onClick={() => setProposal(null)}>
              {t('studio.assistantDiscard')}
            </Button>
          </div>
          <p className="border-t border-line pt-2 text-[9px] leading-relaxed text-stone">{t('studio.conceptNote')}</p>
        </div>
      )}
    </div>
  );
}

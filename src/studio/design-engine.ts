import { PRODUCTS } from '../data/catalog';
import { MATERIAL_BY_ID } from '../data/materials';
import { roomType } from '../data/rooms';
import { parseList } from '../lib/format';
import type { Lighting, Placement, Product, Room } from '../lib/types';
import { makePlacement, placeInRoom, roomBounds, slotOf, type Slot } from './placement';
import { estimateRoom } from './pricing';

export type ProposalItem = { productId: string; qty: number; reason: string; reasonFa: string; slot: Slot };

export type Proposal = {
  title: string;
  titleFa: string;
  summary: string;
  summaryFa: string;
  style: string;
  palette: string[];
  materials: { floor: string; wall: string };
  lighting: Lighting;
  items: ProposalItem[];
  budget: number;
  budgetTarget: number | null;
  notes: string[];
  notesFa: string[];
  detected: { dimensions: string | null; keywords: string[]; style: string };
};

const faDigits: Record<string, string> = {
  '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
};

const normalize = (input: string) =>
  input
    .replace(/[۰-۹]/g, (d) => faDigits[d] ?? d)
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/,/g, '.')
    .toLowerCase();

const STYLE_WORDS: { style: string; words: string[] }[] = [
  { style: 'modern-warm', words: ['warm', 'modern warm', 'گرم', 'مدرن گرم', 'cozy'] },
  { style: 'minimalist', words: ['minimal', 'minimalist', 'مینیمال', 'ساده'] },
  { style: 'japandi', words: ['japandi', 'ژاپندی', 'scandi japanese', 'wabi'] },
  { style: 'scandinavian', words: ['scandinavian', 'nordic', 'اسکاندیناوی'] },
  { style: 'classic', words: ['classic', 'کلاسیک', 'european'] },
  { style: 'industrial', words: ['industrial', 'صناعی', 'loft'] },
  { style: 'luxury', words: ['luxury', 'luxurious', 'لاکچری', 'elegant', 'لوکس'] },
  { style: 'contemporary', words: ['contemporary', 'معاصر'] },
];

const COLOR_WORDS: { hex: string; words: string[] }[] = [
  { hex: '#D9CBB6', words: ['beige', 'بژ', 'cream', 'کرم', 'sand'] },
  { hex: '#6A4A34', words: ['walnut', 'گردو', 'brown', 'قهوه'] },
  { hex: '#C9A579', words: ['oak', 'بلوط', 'wood', 'چوب'] },
  { hex: '#EFEBE4', words: ['white', 'سفید', 'ivory', 'شیری'] },
  { hex: '#3A352E', words: ['black', 'مشکی', 'charcoal', 'ذغالی'] },
  { hex: '#6E7A5A', words: ['green', 'سبز', 'olive', 'زیتون'] },
  { hex: '#B08A5E', words: ['brass', 'برنج', 'gold', 'طلایی'] },
];

const INTENT_WORDS: { slot: Slot; words: string[] }[] = [
  { slot: 'sofa', words: ['sofa', 'couch', 'مبل', 'کاناپه'] },
  { slot: 'armchair', words: ['armchair', 'صندلی راحتی', 'lounge chair'] },
  { slot: 'tv', words: ['tv', 'television', 'تلویزیون', 'oled'] },
  { slot: 'console', words: ['console', 'کنسول', 'media unit'] },
  { slot: 'coffee', words: ['coffee table', 'میز جلومبلی', 'center table'] },
  { slot: 'rug', words: ['rug', 'carpet', 'فرش', 'قالیچه'] },
  { slot: 'plant', words: ['plant', 'گیاه', 'green', 'درخت'] },
  { slot: 'bed', words: ['bed', 'تخت', 'خواب'] },
  { slot: 'wardrobe', words: ['wardrobe', 'closet', 'کمد', 'کلوزت'] },
  { slot: 'table', words: ['dining table', 'table', 'میز غذاخوری', 'میز'] },
  { slot: 'desk', words: ['desk', 'میز کار', 'تحریر'] },
  { slot: 'pendant', words: ['lighting', 'light', 'نور', 'روشنایی', 'آویز', 'لوستر', 'indirect'] },
];

const PRIORITY: Record<string, Slot[]> = {
  LIVING: ['sofa', 'coffee', 'rug', 'console', 'tv', 'plant', 'pendant', 'armchair', 'decor'],
  BEDROOM: ['bed', 'nightstand', 'wardrobe', 'rug', 'pendant', 'plant', 'decor', 'armchair'],
  KITCHEN: ['storage', 'table', 'chair', 'pendant', 'plant', 'decor'],
  BATHROOM: ['storage', 'decor', 'pendant', 'plant'],
  WORK: ['desk', 'chair', 'storage', 'lamp', 'rug', 'pendant', 'plant'],
  ADDITIONAL: ['decor', 'plant', 'pendant', 'storage', 'chair'],
};

const CATEGORY_FOR_SLOT: Record<Slot, string[]> = {
  sofa: ['LIVING', 'OUTDOOR'],
  armchair: ['LIVING', 'OUTDOOR'],
  tv: ['ELECTRONICS'],
  console: ['LIVING'],
  coffee: ['LIVING'],
  rug: ['DECOR'],
  plant: ['DECOR', 'OUTDOOR'],
  lamp: ['LIGHTING'],
  pendant: ['LIGHTING'],
  bed: ['BEDROOM'],
  nightstand: ['BEDROOM'],
  wardrobe: ['BEDROOM'],
  table: ['DINING', 'KITCHEN'],
  chair: ['DINING', 'OFFICE'],
  desk: ['OFFICE'],
  storage: ['LIVING', 'OFFICE', 'KITCHEN', 'BATHROOM'],
  decor: ['DECOR', 'BATHROOM'],
  generic: ['DECOR'],
};

const REASONS: Record<Slot, [string, string]> = {
  sofa: ['Anchors the seating zone against the longest clear wall.', 'پهنه نشستن را در برابر بلندترین دیوار آزاد تثبیت می‌کند.'],
  armchair: ['Adds a second seating angle without blocking circulation.', 'زاویه نشستن دوم را بدون بستن مسیر گردش اضافه می‌کند.'],
  tv: ['Positioned opposite the sofa at a comfortable viewing distance.', 'روبروی مبل و در فاصله دید راحت قرار می‌گیرد.'],
  console: ['Holds the media wall and hides cabling.', 'دیوار مدیا را نگه می‌دارد و کابل‌ها را پنهان می‌کند.'],
  coffee: ['Centred in the seating group at a 0.45 m reach.', 'در مرکز گروه نشیمن و در فاصله دسترسی ۴۵ سانتی‌متر.'],
  rug: ['Defines the zone and improves acoustics.', 'پهنه را تعریف می‌کند و آکوستیک را بهتر می‌کند.'],
  plant: ['Softens the corner and adds a vertical accent.', 'گوشه را نرم می‌کند و یک لهجه عمودی اضافه می‌کند.'],
  lamp: ['Adds a warm task/accent layer at eye level.', 'یک لایه نور گرم تأکیدی در ارتفاع چشم اضافه می‌کند.'],
  pendant: ['Gives a direct light layer over the centre of the room.', 'یک لایه نور مستقیم روی مرکز اتاق ایجاد می‌کند.'],
  bed: ['Headboard on the solid wall, clear walkway on both sides.', 'پشتی روی دیوار صلب، مسیر آزاد در دو طرف.'],
  nightstand: ['Within arm’s reach of the mattress.', 'در دسترس دست از تشک.'],
  wardrobe: ['Full-height storage on the wall with least circulation.', 'انباری تمام‌قد روی دیواری با کمترین گردش.'],
  table: ['Centred with 0.75 m pull-out space for chairs.', 'در مرکز با ۷۵ سانتی‌متر فضای عقب‌نشینی صندلی.'],
  chair: ['Placed at the table with a 0.75 m pull-out clearance.', 'کنار میز با ۷۵ سانتی‌متر فضای عقب‌نشینی.'],
  desk: ['Daylight from the side, screen away from the window.', 'نور روز از پهلو، صفحه دور از پنجره.'],
  storage: ['Uses the least-used wall for closed storage.', 'از کم‌استفاده‌ترین دیوار برای انباری بسته استفاده می‌کند.'],
  decor: ['Finishes the composition without adding clutter.', 'ترکیب را بدون شلوغی کامل می‌کند.'],
  generic: ['Placed within the clear floor area.', 'در محدوده آزاد کف قرار می‌گیرد.'],
};

function pickProduct(
  slot: Slot,
  style: string,
  colorHexes: string[],
  mentioned: string[],
  roomKind: string,
): Product | undefined {
  const categories = CATEGORY_FOR_SLOT[slot];
  const pool = PRODUCTS.filter((p) => {
    if (slotOf(p.procedural) !== slot) return false;
    if (!categories.includes(p.category)) return false;
    if (p.category === 'OUTDOOR' && roomKind !== 'ADDITIONAL') return false;
    if (slot === 'chair' && !['chair', 'stool', 'office-chair'].includes(p.procedural)) return false;
    if (slot === 'table' && p.procedural === 'kitchen-island' && roomKind !== 'KITCHEN') return false;
    return true;
  });
  if (!pool.length) return undefined;

  const scored = pool.map((product) => {
    let score = product.featured ? 2 : 0;
    if (product.style === style) score += 4;
    const productColors = parseList<string>(product.colors);
    if (colorHexes.some((hex) => productColors.includes(hex))) score += 2;
    const haystack = `${product.name} ${product.nameFa} ${product.tags}`.toLowerCase();
    for (const word of mentioned) if (word.length > 2 && haystack.includes(word)) score += 3;
    if (slot === 'tv') {
      const inches = /(\d{2})\s*(?:inch|اینچ)/.exec(mentioned.join(' '));
      if (inches) {
        const target = Number(inches[1]);
        const actual = Number(/(\d{2})/.exec(product.name)?.[1] ?? 65);
        score += 3 - Math.abs(actual - target) / 10;
      }
    }
    if (slot === 'bed' && /queen|160/.test(mentioned.join(' ')) && product.name.includes('Queen')) score += 3;
    return { product, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].product;
}

export function buildProposal(room: Room, brief: string, fa: boolean): Proposal {
  const text = normalize(brief);
  const words = text.split(/[^\p{L}\p{N}.]+/u).filter(Boolean);
  const bounds = roomBounds(room);
  const kind = roomType(room.type);

  const detectedStyle = STYLE_WORDS.find((s) => s.words.some((w) => text.includes(w)))?.style;
  const style = detectedStyle ?? 'modern-warm';

  const colorHexes = COLOR_WORDS.filter((c) => c.words.some((w) => text.includes(w))).map((c) => c.hex);
  const mentionedSlots = INTENT_WORDS.filter((i) => i.words.some((w) => text.includes(w))).map((i) => i.slot);

  const dimensionMatch = /(\d+(?:\.\d+)?)\s*(?:m|متر|متری)?\s*(?:by|x|×|در)\s*(\d+(?:\.\d+)?)\s*(?:m|متر|متری)?/.exec(text);
  const singleMatch = /(\d+(?:\.\d+)?)\s*(?:m|متر|متری|meters|metres)/.exec(text);
  const detectedDimensions = dimensionMatch
    ? `${dimensionMatch[1]} × ${dimensionMatch[2]} m`
    : singleMatch
      ? `${singleMatch[1]} m`
      : null;

  const budgetMatch = /(?:budget|بودجه)[^\d]{0,14}(\d+(?:\.\d+)?)/.exec(text);
  const budgetTarget = budgetMatch ? Number(budgetMatch[1]) : null;

  const category = kind.category;
  const priority = [...new Set([...mentionedSlots, ...(PRIORITY[category] ?? PRIORITY.LIVING)])];

  const items: ProposalItem[] = [];
  const seen = new Set<string>();
  for (const slot of priority) {
    if (slot === 'pendant' && !room.height) continue;
    const product = pickProduct(slot, style, colorHexes, words, category);
    if (!product || seen.has(product.id)) continue;
    seen.add(product.id);
    const qty = slot === 'chair' ? 4 : slot === 'nightstand' ? 2 : slot === 'storage' && category === 'KITCHEN' ? 2 : 1;
    items.push({
      productId: product.id,
      qty,
      reason: REASONS[slot][0],
      reasonFa: REASONS[slot][1],
      slot,
    });
    if (items.length >= 9) break;
  }

  // Respect a stated budget: first swap expensive pieces for cheaper pieces of
  // the same role, then drop the least structural items.
  const priceOf = (id: string) => PRODUCTS.find((p) => p.id === id)?.price ?? 0;
  let budget = items.reduce((sum, item) => sum + priceOf(item.productId) * item.qty, 0);
  if (budgetTarget) {
    // Downgrade to the best same-role alternative that still fits the budget,
    // rather than the absolute cheapest (which would break the design).
    const alternatives = (slot: Slot, currentId: string) => {
      const base = PRODUCTS.find((p) => p.id === currentId);
      const sameSlot = PRODUCTS.filter(
        (p) => slotOf(p.procedural) === slot && p.category !== 'OUTDOOR' && p.id !== currentId,
      );
      const sameSub = base ? sameSlot.filter((p) => p.subcategory === base.subcategory) : [];
      return (sameSub.length ? sameSub : sameSlot).sort((a, b) => b.price - a.price);
    };
    let guard = 0;
    while (budget > budgetTarget && guard++ < 14) {
      let best: { item: ProposalItem; replacement: Product; saving: number } | null = null;
      for (const item of items) {
        const current = priceOf(item.productId);
        const replacement = alternatives(item.slot, item.productId).find(
          (candidate) => candidate.price < current && candidate.price >= current * 0.35,
        );
        if (!replacement) continue;
        const saving = (current - replacement.price) * item.qty;
        if (!best || saving > best.saving) best = { item, replacement, saving };
      }
      if (!best) break;
      budget -= best.saving;
      best.item.productId = best.replacement.id;
    }
    const trimmable: Slot[] = ['decor', 'plant', 'rug', 'armchair', 'lamp', 'storage', 'console'];
    while (budget > budgetTarget && items.length > 3) {
      const index = [...items].reverse().findIndex((item) => trimmable.includes(item.slot));
      if (index === -1) break;
      const realIndex = items.length - 1 - index;
      budget -= priceOf(items[realIndex].productId) * items[realIndex].qty;
      items.splice(realIndex, 1);
    }
  }

  const stylePalette: Record<string, string[]> = {
    'modern-warm': ['#EFE7DA', '#D9CBB6', '#B18A5C', '#6A4A34', '#26221E'],
    minimalist: ['#F5F1E9', '#E4DCCD', '#CFC4B3', '#8B8478', '#26221E'],
    japandi: ['#EDE4D6', '#D9CBB6', '#B08A5E', '#6E7A5A', '#3A352E'],
    scandinavian: ['#F7F3EC', '#E4DCCD', '#A8B0A4', '#C9A579', '#3B3A36'],
    contemporary: ['#EFEBE4', '#CFC4B3', '#9A9184', '#3A352E', '#1F1D1A'],
    classic: ['#F3EDE2', '#D6C4A8', '#B08A5E', '#8C6B45', '#2B241D'],
    industrial: ['#E4E0D8', '#C4BEB4', '#8B8478', '#4A4640', '#26241F'],
    luxury: ['#F1EADF', '#DED2BF', '#CBB79C', '#8A6A45', '#201C18'],
  };
  const palette = [...new Set([...(colorHexes.length ? colorHexes : []), ...(stylePalette[style] ?? stylePalette['modern-warm'])])].slice(0, 5);

  const materials = {
    floor:
      style === 'luxury'
        ? 'marble-carrara'
        : style === 'industrial'
          ? 'microcement'
          : style === 'classic'
            ? 'oak-smoked'
            : style === 'japandi'
              ? 'oak-natural'
              : 'oak-natural',
    wall: colorHexes.includes('#3A352E') ? 'paint-charcoal' : colorHexes.length ? 'paint-clay' : 'paint-ivory',
  };

  const warm = /warm|گرم|cozy|indirect|غیرمستقیم/.test(text);
  const lighting: Lighting = {
    daylight: /night|شب/.test(text) ? 0.35 : 0.9,
    warmth: warm ? 2700 : 3000,
    night: /night|شب/.test(text),
    lamps: true,
  };

  const tv = items.find((i) => i.slot === 'tv');
  const tvProduct = tv ? PRODUCTS.find((p) => p.id === tv.productId) : null;
  const viewing = tvProduct ? ((tvProduct.width / 100) * 1.2).toFixed(1) : null;
  const circulation = Math.max(0.45, Math.min(1.2, bounds.width - 3.2)).toFixed(2);

  const notes = [
    `Room measured at ${bounds.width.toFixed(2)} × ${bounds.depth.toFixed(2)} m (${(bounds.width * bounds.depth).toFixed(2)} m²).`,
    tvProduct && viewing
      ? `Keep ${viewing} m between the screen and the sofa for a ${tvProduct.width} cm panel.`
      : `Keep at least ${circulation} m of clear circulation past the main seating group.`,
    `Wall finish set to ${MATERIAL_BY_ID[materials.wall]?.name ?? 'ivory paint'}; floor to ${MATERIAL_BY_ID[materials.floor]?.name ?? 'natural oak'}.`,
    warm
      ? 'Lighting uses a 2700K warm layer with indirect emphasis for evenings.'
      : 'Lighting uses a neutral 3000K layer for a balanced, architectural feel.',
  ];
  const notesFa = [
    `اتاق ${bounds.width.toFixed(2)} × ${bounds.depth.toFixed(2)} متر (${(bounds.width * bounds.depth).toFixed(2)} مترمربع) اندازه‌گیری شد.`,
    tvProduct && viewing
      ? `برای صفحه ${tvProduct.width} سانتی‌متری، ${viewing} متر بین تلویزیون و مبل فاصله بگذارید.`
      : `حداقل ${circulation} متر مسیر آزاد در کنار گروه نشیمن نگه دارید.`,
    `پوشش دیوار ${MATERIAL_BY_ID[materials.wall]?.nameFa ?? 'رنگ شیری'} و کف ${MATERIAL_BY_ID[materials.floor]?.nameFa ?? 'بلوط طبیعی'} انتخاب شد.`,
    warm
      ? 'روشنایی با لایه گرم ۲۷۰۰ کلوین و تأکید غیرمستقیم برای شب.'
      : 'روشنایی با لایه خنثی ۳۰۰۰ کلوین برای حس معماری متعادل.',
  ];
  if (budgetTarget && budget > budgetTarget) {
    const over = Math.round(budget - budgetTarget);
    notes.push(
      `The closest coherent set is €${Math.round(budget).toLocaleString('en-GB')} — about €${over.toLocaleString('en-GB')} over the stated cap.`,
    );
    notesFa.push(
      `نزدیک‌ترین ترکیب منسجم ${Math.round(budget).toLocaleString('fa-IR')} یورو است؛ حدود ${over.toLocaleString('fa-IR')} یورو بیشتر از سقف اعلام‌شده.`,
    );
  }

  return {
    title: `${style.replace('-', ' ')} ${kind.en.toLowerCase()}`,
    titleFa: `${kind.fa} با سبک ${style === 'modern-warm' ? 'مدرن گرم' : style}`,
    summary: `${items.length} pieces arranged around a ${bounds.width.toFixed(1)} × ${bounds.depth.toFixed(1)} m plan, with ${MATERIAL_BY_ID[materials.floor]?.name ?? 'oak'} floors and a ${lighting.warmth}K light layer.`,
    summaryFa: `${items.length} قطعه حول پلان ${bounds.width.toFixed(1)} × ${bounds.depth.toFixed(1)} متر، با کف ${MATERIAL_BY_ID[materials.floor]?.nameFa ?? 'بلوط'} و لایه نوری ${lighting.warmth} کلوین.`,
    style,
    palette,
    materials,
    lighting,
    items,
    budget,
    budgetTarget,
    notes,
    notesFa,
    detected: { dimensions: detectedDimensions, keywords: words.slice(0, 8), style },
  };
}

/** Turns a proposal into real placements, slot by slot, respecting room bounds. */
export function placeProposal(room: Room, proposal: Proposal): Placement[] {
  const created: Placement[] = [];
  for (const item of proposal.items) {
    const product = PRODUCTS.find((p) => p.id === item.productId);
    if (!product) continue;
    for (let i = 0; i < item.qty; i++) {
      const existing = created.filter((p) => p.roomId === room.id);
      const position = placeInRoom(
        room,
        { procedural: product.procedural, width: product.width, height: product.height, depth: product.depth },
        created.length,
        existing,
      );
      const placement = makePlacement(room, product, position, existing);
      placement.id = `obj-${Date.now().toString(36)}-${created.length}-${i}`;
      created.push(placement);
    }
  }
  return created;
}

export function proposalSummary(room: Room, proposal: Proposal) {
  return estimateRoom(room, placeProposal(room, proposal));
}

import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useFetch } from '../../lib/useFetch';
import { patch, post, del } from '../../lib/api';
import { formatPrice } from '../../lib/format';
import type { Product } from '../../lib/types';
import {
  Button,
  EmptyState,
  Field,
  Input,
  Modal,
  SectionHeading,
  Select,
  Spinner,
  Textarea,
} from '../../components/ui/primitives';

type ProductsData = { products: Product[] };

const CATEGORIES = ['LIVING', 'BEDROOM', 'DINING', 'OFFICE', 'LIGHTING', 'ELECTRONICS', 'DECOR', 'KITCHEN', 'BATHROOM', 'OUTDOOR'];

const AVAILABILITIES = ['IN_STOCK', 'MADE_TO_ORDER', 'OUT_OF_STOCK'];

const AVAILABILITY_LABEL: Record<string, [string, string]> = {
  IN_STOCK: ['In stock', 'موجود'],
  MADE_TO_ORDER: ['Made to order', 'سفارشی'],
  OUT_OF_STOCK: ['Out of stock', 'ناموجود'],
};

type FormState = {
  name: string;
  nameFa: string;
  category: string;
  subcategory: string;
  brand: string;
  price: string;
  width: string;
  height: string;
  depth: string;
  material: string;
  style: string;
  code: string;
  procedural: string;
  availability: string;
  description: string;
};

const emptyForm: FormState = {
  name: '',
  nameFa: '',
  category: 'LIVING',
  subcategory: '',
  brand: '',
  price: '',
  width: '',
  height: '',
  depth: '',
  material: '',
  style: '',
  code: '',
  procedural: 'box',
  availability: 'IN_STOCK',
  description: '',
};

const formFromProduct = (product: Product): FormState => ({
  name: product.name ?? '',
  nameFa: product.nameFa ?? '',
  category: product.category ?? 'LIVING',
  subcategory: product.subcategory ?? '',
  brand: product.brand ?? '',
  price: product.price != null ? String(product.price) : '',
  width: product.width != null ? String(product.width) : '',
  height: product.height != null ? String(product.height) : '',
  depth: product.depth != null ? String(product.depth) : '',
  material: product.material ?? '',
  style: product.style ?? '',
  code: product.code ?? '',
  procedural: product.procedural ?? 'box',
  availability: product.availability ?? 'IN_STOCK',
  description: product.description ?? '',
});

function ProductForm({
  initial,
  fa,
  onClose,
  onSaved,
}: {
  initial: Product | null;
  fa: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [form, setForm] = useState<FormState>(() => (initial ? formFromProduct(initial) : emptyForm));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const set = (key: keyof FormState) => (value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async () => {
    if (!form.name.trim() || !form.code.trim()) {
      setFormError(fa ? 'نام و کد محصول الزامی است.' : 'Name and code are required.');
      return;
    }
    setSaving(true);
    setFormError(null);
    const body = {
      name: form.name,
      nameFa: form.nameFa || form.name,
      category: form.category,
      subcategory: form.subcategory,
      brand: form.brand,
      price: Number(form.price) || 0,
      width: Number(form.width) || 0,
      height: Number(form.height) || 0,
      depth: Number(form.depth) || 0,
      material: form.material,
      style: form.style,
      code: form.code,
      procedural: form.procedural,
      availability: form.availability,
      description: form.description,
    };
    try {
      if (initial) await patch(`/admin/products/${initial.id}`, body);
      else await post('/admin/products', body);
      await onSaved();
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      setFormError(
        message === 'CODE_TAKEN'
          ? fa
            ? 'این کد محصول قبلاً ثبت شده است.'
            : 'This product code is already taken.'
          : fa
            ? 'ذخیرهٔ محصول با خطا مواجه شد.'
            : 'Could not save the product.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={fa ? 'نام (انگلیسی)' : 'Name'} required>
          <Input value={form.name} onChange={(e) => set('name')(e.target.value)} />
        </Field>
        <Field label={fa ? 'نام (فارسی)' : 'Name (Persian)'}>
          <Input value={form.nameFa} onChange={(e) => set('nameFa')(e.target.value)} dir="rtl" />
        </Field>
        <Field label={fa ? 'دسته' : 'Category'} required>
          <Select value={form.category} onChange={(e) => set('category')(e.target.value)}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={fa ? 'زیردسته' : 'Subcategory'}>
          <Input value={form.subcategory} onChange={(e) => set('subcategory')(e.target.value)} />
        </Field>
        <Field label={fa ? 'برند' : 'Brand'}>
          <Input value={form.brand} onChange={(e) => set('brand')(e.target.value)} />
        </Field>
        <Field label={fa ? 'قیمت (یورو)' : 'Price'}>
          <Input type="number" min="0" step="1" value={form.price} onChange={(e) => set('price')(e.target.value)} />
        </Field>
        <Field label={fa ? 'عرض (سانتی‌متر)' : 'Width (cm)'}>
          <Input type="number" min="0" step="1" value={form.width} onChange={(e) => set('width')(e.target.value)} />
        </Field>
        <Field label={fa ? 'ارتفاع (سانتی‌متر)' : 'Height (cm)'}>
          <Input type="number" min="0" step="1" value={form.height} onChange={(e) => set('height')(e.target.value)} />
        </Field>
        <Field label={fa ? 'عمق (سانتی‌متر)' : 'Depth (cm)'}>
          <Input type="number" min="0" step="1" value={form.depth} onChange={(e) => set('depth')(e.target.value)} />
        </Field>
        <Field label={fa ? 'جنس' : 'Material'}>
          <Input value={form.material} onChange={(e) => set('material')(e.target.value)} />
        </Field>
        <Field label={fa ? 'سبک' : 'Style'}>
          <Input value={form.style} onChange={(e) => set('style')(e.target.value)} />
        </Field>
        <Field label={fa ? 'کد محصول' : 'Product code'} required>
          <Input value={form.code} onChange={(e) => set('code')(e.target.value)} />
        </Field>
        <Field label={fa ? 'نوع سه‌بعدی (procedural)' : 'Procedural kind'}>
          <Input value={form.procedural} onChange={(e) => set('procedural')(e.target.value)} />
        </Field>
        <Field label={fa ? 'موجودی' : 'Availability'}>
          <Select value={form.availability} onChange={(e) => set('availability')(e.target.value)}>
            {AVAILABILITIES.map((availability) => (
              <option key={availability} value={availability}>
                {fa ? AVAILABILITY_LABEL[availability][1] : AVAILABILITY_LABEL[availability][0]}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label={fa ? 'توضیحات' : 'Description'}>
        <Textarea value={form.description} onChange={(e) => set('description')(e.target.value)} />
      </Field>
      {formError && <p className="text-[12px] text-red-900">{formError}</p>}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button variant="quiet" size="sm" onClick={onClose}>
          {fa ? 'انصراف' : 'Cancel'}
        </Button>
        <Button variant="brass" size="sm" disabled={saving} onClick={() => void submit()}>
          {saving ? (fa ? 'در حال ذخیره…' : 'Saving…') : initial ? (fa ? 'ذخیرهٔ تغییرات' : 'Save changes') : fa ? 'افزودن محصول' : 'Create product'}
        </Button>
      </div>
    </div>
  );
}

export default function AdminProducts() {
  const { fa } = useI18n();
  const { data, loading, error, reload } = useFetch<ProductsData>('/admin/products');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const products = data?.products ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((product) =>
      [product.name, product.nameFa, product.code, product.brand, product.category]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [products, query]);

  const toggleFlag = async (product: Product, key: 'active' | 'featured') => {
    setBusyId(product.id);
    setRowError(null);
    try {
      const next = !(key === 'active' ? product.active : product.featured);
      await patch(`/admin/products/${product.id}`, { [key]: next });
      await reload();
    } catch {
      setRowError(fa ? 'تغییر وضعیت محصول با خطا مواجه شد.' : 'Could not update the product.');
    } finally {
      setBusyId(null);
    }
  };

  const removeProduct = async (product: Product) => {
    const label = fa ? `محصول «${product.name}» حذف شود؟` : `Delete “${product.name}”?`;
    if (!window.confirm(label)) return;
    setBusyId(product.id);
    setRowError(null);
    try {
      await del(`/admin/products/${product.id}`);
      await reload();
    } catch {
      setRowError(fa ? 'حذف محصول با خطا مواجه شد.' : 'Could not delete the product.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <SectionHeading
        eyebrow={fa ? 'مدیریت استودیو' : 'Studio admin'}
        title={fa ? 'محصولات' : 'Products'}
        body={fa ? 'کاتالوگ مبلمان و تجهیزات استودیو.' : 'The studio’s furniture and fixture catalogue.'}
        action={
          <Button
            variant="brass"
            size="sm"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus size={14} strokeWidth={1.5} className="inline" />
            <span className="ms-2">{fa ? 'محصول جدید' : 'New product'}</span>
          </Button>
        }
      />

      {error && (
        <p className="mt-6 border border-red-900/20 bg-red-900/5 px-4 py-3 text-[12px] text-red-900">
          {fa ? 'خطا در دریافت داده‌ها:' : 'Failed to load data:'} {error}
        </p>
      )}
      {rowError && (
        <p className="mt-6 border border-red-900/20 bg-red-900/5 px-4 py-3 text-[12px] text-red-900">{rowError}</p>
      )}

      <div className="relative mt-8 max-w-sm">
        <Search size={14} strokeWidth={1.5} className="pointer-events-none absolute inset-y-0 start-3 my-auto text-stone" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={fa ? 'جست‌وجو بر اساس نام، کد یا برند…' : 'Search by name, code or brand…'}
          className="ps-9"
        />
      </div>

      {loading && !data ? (
        <div className="mt-12 flex justify-center">
          <Spinner label={fa ? 'در حال بارگذاری…' : 'Loading…'} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title={fa ? 'محصولی یافت نشد' : 'No products found'}
            body={fa ? 'عبارت جست‌وجو را تغییر دهید یا محصول جدیدی بسازید.' : 'Adjust the search or create a new product.'}
          />
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto border border-line bg-cream">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="px-4 py-3 text-start label">{fa ? 'محصول' : 'Product'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'کد' : 'Code'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'دسته' : 'Category'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'برند' : 'Brand'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'قیمت' : 'Price'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'موجودی' : 'Availability'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'فعال' : 'Active'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'ویژه' : 'Featured'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'اقدامات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id} className="border-b border-line last:border-b-0">
                  <td className="px-4 py-3">
                    <span className="block font-medium text-charcoal">{fa ? product.nameFa || product.name : product.name}</span>
                    <span className="block text-[11px] text-stone">{fa ? product.name : product.nameFa}</span>
                  </td>
                  <td className="px-4 py-3 text-[12px] text-charcoal/70">{product.code}</td>
                  <td className="px-4 py-3 text-charcoal/70">{product.category}</td>
                  <td className="px-4 py-3 text-charcoal/70">{product.brand || '—'}</td>
                  <td className="px-4 py-3 text-charcoal/70">{formatPrice(product.price ?? 0, fa, product.currency || 'EUR')}</td>
                  <td className="px-4 py-3 text-[12px] text-charcoal/70">
                    {AVAILABILITY_LABEL[product.availability]
                      ? fa
                        ? AVAILABILITY_LABEL[product.availability][1]
                        : AVAILABILITY_LABEL[product.availability][0]
                      : product.availability}
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      variant={product.active ? 'primary' : 'quiet'}
                      size="sm"
                      disabled={busyId === product.id}
                      onClick={() => void toggleFlag(product, 'active')}
                    >
                      {product.active ? (fa ? 'فعال' : 'Yes') : fa ? 'غیرفعال' : 'No'}
                    </Button>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      variant={product.featured ? 'brass' : 'quiet'}
                      size="sm"
                      disabled={busyId === product.id}
                      onClick={() => void toggleFlag(product, 'featured')}
                    >
                      {product.featured ? (fa ? 'ویژه' : 'Yes') : fa ? 'معمولی' : 'No'}
                    </Button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditing(product);
                          setModalOpen(true);
                        }}
                        className="text-[11px] uppercase tracking-[0.14em] text-charcoal underline-offset-4 hover:underline"
                      >
                        {fa ? 'ویرایش' : 'Edit'}
                      </button>
                      <span className="text-line">·</span>
                      <button
                        onClick={() => void removeProduct(product)}
                        disabled={busyId === product.id}
                        className="text-[11px] uppercase tracking-[0.14em] text-red-900 underline-offset-4 hover:underline"
                      >
                        {fa ? 'حذف' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? (fa ? 'ویرایش محصول' : 'Edit product') : fa ? 'محصول جدید' : 'New product'}
        wide
      >
        <ProductForm
          key={editing?.id ?? 'new'}
          initial={editing}
          fa={fa}
          onClose={() => setModalOpen(false)}
          onSaved={reload}
        />
      </Modal>
    </div>
  );
}

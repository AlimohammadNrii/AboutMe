import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Plus } from 'lucide-react';
import type { Product } from '../../data/catalog';
import { useI18n } from '../../lib/i18n';
import { formatPrice, parseList } from '../../lib/format';
import { MATERIALS, materialLabel } from '../../data/materials';
import { Button, Modal, cx } from '../../components/ui/primitives';
import { buildFurniture } from './models';
import { disposeModel, upholsteryKind } from './pbr';
import { MaterialSwatch } from './ProductThumb';

const FINISHES = MATERIALS.filter((material) =>
  ['FABRIC', 'WOOD', 'STONE', 'METAL', 'PAINT'].includes(material.category),
).slice(0, 14);

function PreviewEnvironment() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const environment = new RoomEnvironment();
    scene.environment = pmrem.fromScene(environment, 0.04).texture;
    scene.environmentIntensity = 0.9;
    environment.dispose();
    pmrem.dispose();
  }, [gl, scene]);
  return null;
}

function PreviewModel({ product, color, materialId }: { product: Product; color: string; materialId: string | null }) {
  const model = useMemo(() => {
    const colors = parseList<string>(product.colors);
    return buildFurniture({
      kind: product.procedural,
      w: product.width / 100,
      h: product.height / 100,
      d: product.depth / 100,
      color,
      accent: colors[1] ?? color,
      wood: /walnut|oak|teak|ash|mahogany|wood|timber/i.test(product.material) ? color : '#8B6B4C',
      fabricKind: upholsteryKind(product.material),
      materialId,
      config: {},
    });
  }, [product, color, materialId]);

  useEffect(() => () => disposeModel(model), [model]);

  return <primitive object={model} />;
}

function PreviewStage({ product, color, materialId }: { product: Product; color: string; materialId: string | null }) {
  const frame = useRef<THREE.Group>(null);
  const target = product.height / 200;
  const span = Math.max(product.width, product.depth, product.height) / 100;

  return (
    <>
      <PreviewEnvironment />
      <ambientLight intensity={0.5} color="#FFF6EA" />
      <directionalLight position={[2.2, 3.4, 2.6]} intensity={2.2} color="#FFF3E2" castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-2.4, 1.6, -1.8]} intensity={0.7} color="#DCE6F2" />
      <group ref={frame} position={[0, 0, 0]}>
        <PreviewModel product={product} color={color} materialId={materialId} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow>
        <circleGeometry args={[span * 0.95, 64]} />
        <meshStandardMaterial color="#E9E2D6" roughness={0.9} />
      </mesh>
      <OrbitControls
        makeDefault
        autoRotate
        autoRotateSpeed={1.1}
        enablePan={false}
        minDistance={span * 1.1}
        maxDistance={span * 3.2}
        minPolarAngle={0.5}
        maxPolarAngle={Math.PI / 2.05}
        target={[0, target, 0]}
      />
    </>
  );
}

export function ProductPreview3D({
  product,
  open,
  onClose,
  onAdd,
}: {
  product: Product | null;
  open: boolean;
  onClose: () => void;
  onAdd: (color: string, materialId: string | null) => void;
}) {
  const { fa } = useI18n();
  const colors = useMemo(() => (product ? parseList<string>(product.colors) : []), [product]);
  const [color, setColor] = useState(colors[0] ?? '#CFC1AC');
  const [materialId, setMaterialId] = useState<string | null>(null);

  useEffect(() => {
    setColor(colors[0] ?? '#CFC1AC');
    setMaterialId(null);
  }, [product?.id, colors]);

  if (!product) return null;

  return (
    <Modal open={open} onClose={onClose} title={fa ? product.nameFa : product.name} wide>
      <div className="grid gap-5 sm:grid-cols-[1.15fr_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden border border-line bg-[#EFE9DE]">
          <Canvas
            shadows
            dpr={[1, 1.8]}
            camera={{ position: [Math.max(1, product.width / 90), product.height / 130 + 0.7, Math.max(1.4, product.depth / 70)], fov: 34, near: 0.02, far: 40 }}
            gl={{ antialias: true, alpha: true }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.1;
            }}
          >
            <Suspense fallback={null}>
              <PreviewStage product={product} color={color} materialId={materialId} />
            </Suspense>
          </Canvas>
          <span className="pointer-events-none absolute bottom-2 left-2 bg-cream/85 px-2 py-1 text-[9px] uppercase tracking-[0.16em] text-charcoal/55">
            {fa ? 'چرخش ۳۶۰ درجه' : '360° preview'}
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">
              {product.brand} · {product.code}
            </p>
            <h3 className="display mt-1 text-xl leading-tight">{fa ? product.nameFa : product.name}</h3>
            <p className="mt-1 text-[11px] leading-relaxed text-stone">{fa ? product.descriptionFa : product.description}</p>
          </div>

          <div className="grid grid-cols-3 gap-2 border-y border-line py-2 text-center">
            {[
              [fa ? 'عرض' : 'Width', product.width],
              [fa ? 'عمق' : 'Depth', product.depth],
              [fa ? 'ارتفاع' : 'Height', product.height],
            ].map(([label, value]) => (
              <div key={String(label)}>
                <p className="text-[9px] uppercase tracking-[0.14em] text-stone">{label}</p>
                <p className="text-[12px]" dir="ltr">
                  {value} cm
                </p>
              </div>
            ))}
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? 'رنگ' : 'Colour'}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {colors.map((item) => (
                <button
                  key={item}
                  onClick={() => setColor(item)}
                  className={cx('h-7 w-7 border transition-transform', color === item ? 'border-charcoal ring-1 ring-charcoal' : 'border-line hover:scale-105')}
                  style={{ background: item }}
                  aria-label={item}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? 'متریال' : 'Material'}</p>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              <button
                onClick={() => setMaterialId(null)}
                className={cx(
                  'border px-1 py-1 text-[9px]',
                  materialId === null ? 'border-charcoal bg-charcoal text-ivory' : 'border-line text-charcoal/60',
                )}
              >
                {fa ? 'اصلی' : 'Original'}
              </button>
              {FINISHES.map((material) => (
                <button
                  key={material.id}
                  onClick={() => {
                    setMaterialId(material.id);
                    setColor(material.color);
                  }}
                  title={materialLabel(material.id, fa)}
                  className={cx(
                    'relative aspect-square overflow-hidden border',
                    materialId === material.id ? 'border-charcoal ring-1 ring-charcoal' : 'border-line hover:border-charcoal/40',
                  )}
                >
                  <MaterialSwatch materialId={material.id} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-line pt-3">
            <div>
              <p className="text-[9px] uppercase tracking-[0.14em] text-stone">{fa ? 'قیمت' : 'Price'}</p>
              <p className="text-[14px]">{formatPrice(product.price, fa)}</p>
            </div>
            <Button
              onClick={() => {
                onAdd(color, materialId);
                onClose();
              }}
            >
              <Plus size={13} /> {fa ? 'افزودن به اتاق' : 'Add to room'}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

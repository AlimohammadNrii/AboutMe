import { useEffect, useMemo } from 'react';
import type { Placement } from '../../lib/types';
import { PRODUCT_BY_ID } from '../../data/catalog';
import { parseList } from '../../lib/format';
import { disposeModel, upholsteryKind } from './pbr';
import { buildFurniture } from './models';

const WOOD_HINTS = /walnut|oak|teak|ash|mahogany|wood|timber|bamboo|rattan/i;

/** Real geometry for a placement: a procedural, dimensionally accurate 3D model. */
export function Furniture3D({ placement }: { placement: Placement; selected?: boolean }) {
  const product = PRODUCT_BY_ID[placement.productId];
  const palette = useMemo(() => parseList<string>(product?.colors), [product?.colors]);

  const model = useMemo(() => {
    const color = placement.color ?? palette[0] ?? '#CFC1AC';
    const accent = palette[1] ?? palette[0] ?? '#B9A88F';
    const wood = WOOD_HINTS.test(product?.material ?? '') ? color : '#8B6B4C';
    return buildFurniture({
      kind: placement.kind,
      w: Math.max(0.05, placement.width),
      h: Math.max(0.05, placement.height),
      d: Math.max(0.02, placement.depth),
      color,
      accent,
      wood,
      fabricKind: upholsteryKind(product?.material),
      materialId: placement.material,
      config: placement.config,
    });
  }, [placement.kind, placement.width, placement.height, placement.depth, placement.color, placement.material, placement.config, palette, product?.material]);

  useEffect(() => () => disposeModel(model), [model]);

  return <primitive object={model} />;
}

import * as THREE from 'three';
import type { BuildArgs } from './core';
import {
  buildArmchair,
  buildBed,
  buildBench,
  buildChair,
  buildOfficeChair,
  buildOttoman,
  buildSectional,
  buildSofa,
  buildStool,
} from './seating';
import {
  buildBookshelf,
  buildCabinet,
  buildConsole,
  buildCoffeeTable,
  buildCountertop,
  buildDesk,
  buildDivider,
  buildDiningTable,
  buildDresser,
  buildFiling,
  buildKitchenIsland,
  buildNightstand,
  buildRoundTable,
  buildSideboard,
  buildSideTable,
  buildTvConsole,
  buildWardrobe,
} from './surfaces';
import {
  buildArtwork,
  buildBathtub,
  buildBlind,
  buildCeilingLight,
  buildChandelier,
  buildClock,
  buildCoffeeMachine,
  buildCushion,
  buildCurtain,
  buildDeck,
  buildDecor,
  buildDishwasher,
  buildFaucet,
  buildFloorLamp,
  buildFridge,
  buildGeneric,
  buildLedStrip,
  buildMicrowave,
  buildMirror,
  buildOutdoorLight,
  buildOven,
  buildPathway,
  buildPendant,
  buildPlant,
  buildPool,
  buildProjector,
  buildRug,
  buildSconce,
  buildShower,
  buildSink,
  buildSpeaker,
  buildTableLamp,
  buildToilet,
  buildTrackLight,
  buildTree,
  buildTv,
  buildUmbrella,
  buildVanity,
  buildVase,
  buildWashbasin,
  buildWasher,
} from './objects';

const BUILDERS: Record<string, (o: BuildArgs) => THREE.Group> = {
  sofa: buildSofa,
  sectional: buildSectional,
  armchair: buildArmchair,
  chair: buildChair,
  stool: buildStool,
  'office-chair': buildOfficeChair,
  ottoman: buildOttoman,
  bench: buildBench,
  bed: buildBed,

  'coffee-table': buildCoffeeTable,
  'side-table': buildSideTable,
  'dining-table': buildDiningTable,
  'round-table': buildRoundTable,
  desk: buildDesk,
  'vanity-desk': buildDesk,
  console: buildConsole,
  sideboard: buildSideboard,
  cabinet: buildCabinet,
  bookshelf: buildBookshelf,
  wardrobe: buildWardrobe,
  dresser: buildDresser,
  nightstand: buildNightstand,
  filing: buildFiling,
  'tv-console': buildTvConsole,
  'kitchen-island': buildKitchenIsland,
  countertop: buildCountertop,
  divider: buildDivider,

  tv: buildTv,
  rug: buildRug,
  plant: buildPlant,
  tree: buildTree,

  pendant: buildPendant,
  chandelier: buildChandelier,
  'ceiling-light': buildCeilingLight,
  'track-light': buildTrackLight,
  sconce: buildSconce,
  'floor-lamp': buildFloorLamp,
  'table-lamp': buildTableLamp,
  'led-strip': buildLedStrip,
  'outdoor-light': buildOutdoorLight,

  mirror: buildMirror,
  artwork: buildArtwork,
  vase: buildVase,
  clock: buildClock,
  cushion: buildCushion,
  curtain: buildCurtain,
  blind: buildBlind,
  decor: buildDecor,

  bathtub: buildBathtub,
  shower: buildShower,
  toilet: buildToilet,
  sink: buildSink,
  washbasin: buildWashbasin,
  vanity: buildVanity,
  faucet: buildFaucet,

  fridge: buildFridge,
  oven: buildOven,
  microwave: buildMicrowave,
  washer: buildWasher,
  dryer: buildWasher,
  dishwasher: buildDishwasher,
  'coffee-machine': buildCoffeeMachine,
  projector: buildProjector,
  speaker: buildSpeaker,
  soundbar: buildSpeaker,

  umbrella: buildUmbrella,
  pool: buildPool,
  deck: buildDeck,
  pathway: buildPathway,
};

export type ModelOptions = Omit<BuildArgs, 'w' | 'h' | 'd'> & { kind: string; w: number; h: number; d: number };

/** Build a real 3D model for a catalogue kind, in metres, standing on y = 0. */
export function buildFurniture({ kind, ...args }: ModelOptions): THREE.Group {
  const builder = BUILDERS[kind] ?? buildGeneric;
  const model = builder(args as BuildArgs);
  model.traverse((child) => {
    const m = child as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  return model;
}

export { buildFurniture as buildModel };
export type { BuildArgs };

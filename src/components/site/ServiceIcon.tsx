import {
  Armchair,
  Bath,
  Bed,
  ChefHat,
  ClipboardList,
  Compass,
  Box as Cube,
  Hammer,
  Home,
  Lamp,
  Ruler,
  Sofa,
  Trees,
} from 'lucide-react';

const MAP: Record<string, typeof Home> = {
  home: Home,
  hammer: Hammer,
  chef: ChefHat,
  bath: Bath,
  sofa: Sofa,
  bed: Bed,
  lamp: Lamp,
  armchair: Armchair,
  ruler: Ruler,
  compass: Compass,
  cube: Cube,
  clipboard: ClipboardList,
  trees: Trees,
};

export function ServiceIcon({ name, size = 22, className }: { name: string; size?: number; className?: string }) {
  const Icon = MAP[name] ?? Home;
  return <Icon size={size} strokeWidth={1.2} className={className} />;
}

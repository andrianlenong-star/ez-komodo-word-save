import type { AdventureEnvironment } from '../../../types/index';

export interface EnvironmentBackdropConfig {
  id: AdventureEnvironment;
  label: string;
  src: string;
  alt: string;
  imgClassName: string;
  containerBgClass: string;
  overlayScrimClass: string;
}

export const ENVIRONMENT_LABELS: Record<AdventureEnvironment, string> = {
  komodo_island: 'Pulau Komodo',
  tropical_forest: 'Hutan Tropis',
  ancient_temple: 'Candi Kuno',
  underwater_world: 'Dunia Bawah Laut',
  mountain_adventure: 'Petualangan Gunung',
  snowy_mountain: 'Pegunungan Salju',
  space_exploration: 'Jelajah Antariksa',
};

export const ENVIRONMENT_BACKDROPS: Record<AdventureEnvironment, EnvironmentBackdropConfig> = {
  komodo_island: {
    id: 'komodo_island',
    label: ENVIRONMENT_LABELS.komodo_island,
    src: '/assets/aistudio/images__1__fb43ecc0.jpeg',
    alt: 'Latar 3D Clipart Pantai Pulau Komodo',
    imgClassName: 'object-cover object-[50%_58%] scale-[1.14]',
    containerBgClass: 'bg-[#CBEAF5]',
    overlayScrimClass: 'from-[#0F1D33]/35 via-[#0F1D33]/10 to-transparent',
  },
  tropical_forest: {
    id: 'tropical_forest',
    label: ENVIRONMENT_LABELS.tropical_forest,
    src: '/assets/aistudio/image_47bd2924.png',
    alt: 'Latar 3D Clipart Hutan Tropis',
    imgClassName: 'object-cover object-[50%_55%] scale-[1.06]',
    containerBgClass: 'bg-[#1C4731]',
    overlayScrimClass: 'from-[#0B2216]/45 via-[#0B2216]/12 to-transparent',
  },
  ancient_temple: {
    id: 'ancient_temple',
    label: ENVIRONMENT_LABELS.ancient_temple,
    src: '/assets/aistudio/image_d552206a.png',
    alt: 'Latar 3D Clipart Candi Kuno',
    imgClassName: 'object-cover object-[50%_56%] scale-[1.06]',
    containerBgClass: 'bg-[#2A180D]',
    overlayScrimClass: 'from-[#1A0D05]/50 via-[#1A0D05]/15 to-transparent',
  },
  underwater_world: {
    id: 'underwater_world',
    label: ENVIRONMENT_LABELS.underwater_world,
    src: '/assets/aistudio/image_e5e6bafb.png',
    alt: 'Latar 3D Clipart Dunia Bawah Laut',
    imgClassName: 'object-cover object-[50%_50%] scale-[1.58]',
    containerBgClass: 'bg-[#0A3452]',
    overlayScrimClass: 'from-[#062136]/45 via-[#062136]/10 to-transparent',
  },
  mountain_adventure: {
    id: 'mountain_adventure',
    label: ENVIRONMENT_LABELS.mountain_adventure,
    src: '/assets/aistudio/image_bd972941.png',
    alt: 'Latar 3D Clipart Petualangan Gunung',
    imgClassName: 'object-cover object-[50%_54%] scale-[1.06]',
    containerBgClass: 'bg-[#1F3D2B]',
    overlayScrimClass: 'from-[#0F2418]/45 via-[#0F2418]/12 to-transparent',
  },
  snowy_mountain: {
    id: 'snowy_mountain',
    label: ENVIRONMENT_LABELS.snowy_mountain,
    src: '/assets/aistudio/image_d8a887a2.png',
    alt: 'Latar 3D Clipart Pegunungan Salju',
    imgClassName: 'object-cover object-[50%_74%] scale-[1.16]',
    containerBgClass: 'bg-[#DCE8F2]',
    overlayScrimClass: 'from-[#172A46]/35 via-[#172A46]/10 to-transparent',
  },
  space_exploration: {
    id: 'space_exploration',
    label: ENVIRONMENT_LABELS.space_exploration,
    src: '/assets/aistudio/image_9d2d8b38.png',
    alt: 'Latar 3D Clipart Jelajah Antariksa',
    imgClassName: 'object-cover object-[50%_58%] scale-[1.06]',
    containerBgClass: 'bg-[#0F1733]',
    overlayScrimClass: 'from-[#070B1E]/45 via-[#070B1E]/10 to-transparent',
  },
};

export function getEnvironmentBackdrop(env: AdventureEnvironment): EnvironmentBackdropConfig {
  return ENVIRONMENT_BACKDROPS[env] ?? ENVIRONMENT_BACKDROPS.komodo_island;
}

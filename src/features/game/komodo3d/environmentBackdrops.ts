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

const SPACE_CLIPART_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="#070B1E"/>
      <stop offset="48%" stop-color="#131E46"/>
      <stop offset="82%" stop-color="#221D52"/>
      <stop offset="100%" stop-color="#0F1733"/>
    </linearGradient>
    <radialGradient id="nebulaA" cx="0.24" cy="0.3" r="0.45">
      <stop offset="0%" stop-color="#4F46E5" stop-opacity="0.42"/>
      <stop offset="60%" stop-color="#7C3AED" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#0F1733" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="nebulaB" cx="0.78" cy="0.25" r="0.38">
      <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#0F1733" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="planetBody" cx="0.36" cy="0.32" r="0.65">
      <stop offset="0%" stop-color="#FDE68A"/>
      <stop offset="45%" stop-color="#F59E0B"/>
      <stop offset="85%" stop-color="#B45309"/>
      <stop offset="100%" stop-color="#78350F"/>
    </radialGradient>
    <radialGradient id="moonBody" cx="0.35" cy="0.3" r="0.65">
      <stop offset="0%" stop-color="#F8FAFC"/>
      <stop offset="65%" stop-color="#CBD5E1"/>
      <stop offset="100%" stop-color="#64748B"/>
    </radialGradient>
    <linearGradient id="groundMoon" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#475569"/>
      <stop offset="55%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#1E293B"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="900" fill="url(#sky)"/>
  <rect width="1200" height="900" fill="url(#nebulaA)"/>
  <rect width="1200" height="900" fill="url(#nebulaB)"/>
  <g fill="#FFFFFF">
    <circle cx="110" cy="110" r="2.5" opacity="0.9"/><circle cx="215" cy="185" r="1.8" opacity="0.7"/>
    <circle cx="340" cy="95" r="3" opacity="0.95"/><circle cx="480" cy="150" r="1.8" opacity="0.75"/>
    <circle cx="590" cy="80" r="2.4" opacity="0.85"/><circle cx="720" cy="135" r="2" opacity="0.75"/>
    <circle cx="885" cy="90" r="3.2" opacity="0.95"/><circle cx="1040" cy="160" r="2.2" opacity="0.8"/>
    <circle cx="1130" cy="270" r="2.6" opacity="0.85"/><circle cx="160" cy="310" r="2.2" opacity="0.8"/>
    <circle cx="430" cy="290" r="2.5" opacity="0.7"/><circle cx="655" cy="260" r="1.7" opacity="0.8"/>
    <circle cx="965" cy="340" r="2" opacity="0.7"/><circle cx="80" cy="460" r="2" opacity="0.6"/>
    <circle cx="1090" cy="480" r="2.4" opacity="0.75"/><circle cx="530" cy="390" r="2" opacity="0.7"/>
  </g>
  <g transform="translate(910 215) rotate(-18)">
    <ellipse cx="0" cy="0" rx="185" ry="44" fill="none" stroke="#FDE68A" stroke-width="18" opacity="0.45"/>
    <circle cx="0" cy="0" r="96" fill="url(#planetBody)"/>
    <path d="M -185 0 A 185 44 0 0 0 185 0" fill="none" stroke="#FEF3C7" stroke-width="14" opacity="0.8"/>
    <path d="M -162 4 A 162 36 0 0 0 162 4" fill="none" stroke="#F59E0B" stroke-width="7" opacity="0.75"/>
  </g>
  <g transform="translate(230 225)">
    <circle cx="0" cy="0" r="64" fill="url(#moonBody)"/>
    <circle cx="-18" cy="-12" r="12" fill="#94A3B8" opacity="0.5"/>
    <circle cx="22" cy="16" r="16" fill="#94A3B8" opacity="0.45"/>
    <circle cx="14" cy="-24" r="8" fill="#94A3B8" opacity="0.4"/>
  </g>
  <path d="M 0 675 Q 320 620 600 660 T 1200 645 L 1200 900 L 0 900 Z" fill="url(#groundMoon)"/>
  <ellipse cx="260" cy="760" rx="90" ry="22" fill="#1E293B" opacity="0.55"/>
  <ellipse cx="890" cy="745" rx="115" ry="26" fill="#1E293B" opacity="0.55"/>
  <ellipse cx="600" cy="810" rx="185" ry="30" fill="#1E293B" opacity="0.4"/>
</svg>`;

const SPACE_CLIPART_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(SPACE_CLIPART_SVG)}`;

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
    src: SPACE_CLIPART_SRC,
    alt: 'Latar 3D Clipart Jelajah Antariksa',
    imgClassName: 'object-cover object-center scale-[1.04]',
    containerBgClass: 'bg-[#0F1733]',
    overlayScrimClass: 'from-[#070B1E]/45 via-[#070B1E]/10 to-transparent',
  },
};

export function getEnvironmentBackdrop(env: AdventureEnvironment): EnvironmentBackdropConfig {
  return ENVIRONMENT_BACKDROPS[env] ?? ENVIRONMENT_BACKDROPS.komodo_island;
}

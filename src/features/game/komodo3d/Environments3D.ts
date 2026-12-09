import * as THREE from 'three';
import type { AdventureEnvironment } from '../../../types/index';

export interface EnvironmentHandle {
  group: THREE.Group;
  animatedProps: THREE.Object3D[];
  skyColor: number;
  fogColor: number;
  keyColor: number;
  hemiSky: number;
  hemiGround: number;
  dispose: () => void;
}

interface EnvTheme {
  skyColor: number;
  fogColor: number;
  groundColor: number;
  groundSecondary: number;
  keyColor: number;
  hemiSky: number;
  hemiGround: number;
}

const ENV_THEMES: Record<AdventureEnvironment, EnvTheme> = {
  komodo_island: {
    skyColor: 0x9bd7ee,
    fogColor: 0xcbeaf5,
    groundColor: 0xe4d2ba,
    groundSecondary: 0x486e29,
    keyColor: 0xfff3dc,
    hemiSky: 0xbfeaf5,
    hemiGround: 0xc8b295,
  },
  tropical_forest: {
    skyColor: 0xa6e3c9,
    fogColor: 0xbcebd7,
    groundColor: 0x4f7d49,
    groundSecondary: 0x355c33,
    keyColor: 0xffeec2,
    hemiSky: 0x8fe0be,
    hemiGround: 0x384d2c,
  },
  ancient_temple: {
    skyColor: 0xe9cfa6,
    fogColor: 0xebd7b8,
    groundColor: 0x9b8f7a,
    groundSecondary: 0x6f6759,
    keyColor: 0xffd599,
    hemiSky: 0xe6c89c,
    hemiGround: 0x5d5345,
  },
  underwater_world: {
    skyColor: 0x1e6b8a,
    fogColor: 0x1e6b8a,
    groundColor: 0xc2b280,
    groundSecondary: 0x5c969e,
    keyColor: 0x90e0ef,
    hemiSky: 0x48cae4,
    hemiGround: 0x1d4e66,
  },
  mountain_adventure: {
    skyColor: 0xb5d8f7,
    fogColor: 0xd2e6f9,
    groundColor: 0x738c6d,
    groundSecondary: 0x8d959e,
    keyColor: 0xfff5e4,
    hemiSky: 0xb8dbf7,
    hemiGround: 0x5b646e,
  },
  snowy_mountain: {
    skyColor: 0xdce8f2,
    fogColor: 0xeaf2f8,
    groundColor: 0xe6eef6,
    groundSecondary: 0x9fb4c8,
    keyColor: 0xf4f9ff,
    hemiSky: 0xdbeafe,
    hemiGround: 0x94a3b8,
  },
  space_exploration: {
    skyColor: 0x0f1a33,
    fogColor: 0x162447,
    groundColor: 0x4c587a,
    groundSecondary: 0x2e3752,
    keyColor: 0xd8e8ff,
    hemiSky: 0x4361ee,
    hemiGround: 0x1f2544,
  },
};

export function buildAdventureEnvironment(
  env: AdventureEnvironment,
  _maxAnisotropy: number,
): EnvironmentHandle {
  const theme = ENV_THEMES[env] ?? ENV_THEMES.komodo_island;
  const group = new THREE.Group();
  const animatedProps: THREE.Object3D[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  // Every adventure environment renders a full-bleed 3D clipart backdrop behind the
  // transparent WebGL canvas — omit opaque procedural terrain/props so the artwork shines cleanly.
  return {
    group,
    animatedProps,
    skyColor: theme.skyColor,
    fogColor: theme.fogColor,
    keyColor: theme.keyColor,
    hemiSky: theme.hemiSky,
    hemiGround: theme.hemiGround,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}



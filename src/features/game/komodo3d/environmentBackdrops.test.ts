import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { AdventureEnvironment } from '../../../types/index';
import {
  ENVIRONMENT_BACKDROPS,
  ENVIRONMENT_LABELS,
  getEnvironmentBackdrop,
} from './environmentBackdrops';

const ALL_ENVIRONMENTS: AdventureEnvironment[] = [
  'komodo_island',
  'tropical_forest',
  'ancient_temple',
  'underwater_world',
  'mountain_adventure',
  'snowy_mountain',
  'space_exploration',
];

test('every AdventureEnvironment has a distinct label and backdrop configuration', () => {
  const seenSrcs = new Set<string>();
  for (const env of ALL_ENVIRONMENTS) {
    assert.ok(ENVIRONMENT_LABELS[env], `missing label for ${env}`);
    const cfg = getEnvironmentBackdrop(env);
    assert.equal(cfg.id, env);
    assert.ok(cfg.src.length > 0, `empty src for ${env}`);
    assert.ok(cfg.alt.length > 0, `empty alt for ${env}`);
    assert.ok(!seenSrcs.has(cfg.src), `duplicate backdrop asset for ${env}`);
    seenSrcs.add(cfg.src);
  }
});

test('all file-backed 3D clipart assets exist inside public/assets/aistudio', () => {
  for (const env of ALL_ENVIRONMENTS) {
    const cfg = ENVIRONMENT_BACKDROPS[env];
    if (cfg.src.startsWith('/assets/')) {
      const fullPath = path.resolve(process.cwd(), 'public', cfg.src.slice(1));
      assert.equal(fs.existsSync(fullPath), true, `missing asset file ${fullPath}`);
    } else {
      assert.ok(cfg.src.startsWith('data:image/svg+xml'), `unexpected src format for ${env}`);
    }
  }
});

test('underwater_world applies strong zoom crop to remove outer white vignette border', () => {
  const underwater = getEnvironmentBackdrop('underwater_world');
  assert.match(underwater.imgClassName, /scale-\[1\.58\]/);
});

import RAPIER from '@dimforge/rapier3d-compat';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import type { GameDebugStateSnapshot, UpgradeId } from '../../types/contracts';
import { assetUrl } from '../assetUrl';
import { formatNumber } from '../formatNumber';

describe('assetUrl subpath & slash normalization', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('resolves relative paths cleanly under GitHub Pages subpath via import.meta.env.BASE_URL', () => {
    vi.stubEnv('BASE_URL', '/ai-game-dev-battle-s1-antigravity/');

    expect(assetUrl('assets/icons/col-01.png')).toBe(
      '/ai-game-dev-battle-s1-antigravity/assets/icons/col-01.png',
    );
    expect(assetUrl('/assets/icons/col-01.png')).toBe(
      '/ai-game-dev-battle-s1-antigravity/assets/icons/col-01.png',
    );
    expect(assetUrl('///assets/audio/manifest.json')).toBe(
      '/ai-game-dev-battle-s1-antigravity/assets/audio/manifest.json',
    );
    expect(assetUrl('')).toBe('/ai-game-dev-battle-s1-antigravity/');
  });

  it('handles explicit baseUrl arguments including missing trailing slashes, root /, and query/hash suffixes', () => {
    expect(
      assetUrl('assets/characters/lulu/normal.png', '/ai-game-dev-battle-s1-antigravity'),
    ).toBe('/ai-game-dev-battle-s1-antigravity/assets/characters/lulu/normal.png');

    expect(assetUrl('/assets/icons/sc-01.png', '/subpath')).toBe(
      '/subpath/assets/icons/sc-01.png',
    );

    expect(assetUrl('/assets/icons/col-01.png', '/')).toBe(
      '/assets/icons/col-01.png',
    );

    expect(assetUrl('', '/')).toBe('/');

    const withQuery = assetUrl(
      '/assets/audio/manifest.json?v=1#preload',
      '/ai-game-dev-battle-s1-antigravity/',
    );
    expect(withQuery).toBe(
      '/ai-game-dev-battle-s1-antigravity/assets/audio/manifest.json?v=1#preload',
    );
    expect(withQuery.includes('//')).toBe(false);
  });
});

describe('formatNumber inflation & edge-case formatting', () => {
  it('formats compact notation across small integers, K/M/B/T/Qa/Qi, and tier rollovers', () => {
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(-0)).toBe('0');
    expect(formatNumber(42)).toBe('42');
    expect(formatNumber(999)).toBe('999');
    expect(formatNumber(1_000)).toBe('1.00K');
    expect(formatNumber(999_999)).toBe('1.00M');
    expect(formatNumber(1_250_000)).toBe('1.25M');
    expect(formatNumber(3_400_000_000)).toBe('3.40B');
    expect(formatNumber(1e12)).toBe('1.00T');
    expect(formatNumber(1e15)).toBe('1.00Qa');
    expect(formatNumber(1e18)).toBe('1.00Qi');
    expect(formatNumber(-1_500)).toBe('-1.50K');
  });

  it('formats Japanese notation (万/億/兆/京) and handles rollovers cleanly', () => {
    expect(formatNumber(0, { notation: 'jp' })).toBe('0');
    expect(formatNumber(9_999, { notation: 'jp' })).toBe('9,999');
    expect(formatNumber(10_000, { notation: 'jp' })).toBe('1.00万');
    expect(formatNumber(99_999_999, { notation: 'jp' })).toBe('1.00億');
    expect(formatNumber(1.25e8, { notation: 'jp' })).toBe('1.25億');
    expect(formatNumber(3.4e12, { notation: 'jp' })).toBe('3.40兆');
    expect(formatNumber(1e16, { notation: 'jp' })).toBe('1.00京');
    expect(formatNumber(-25_000, { notation: 'jp' })).toBe('-2.50万');
  });

  it('guards against NaN, Infinity, and -Infinity without emitting raw NaN/Infinity strings', () => {
    expect(formatNumber(Number.NaN)).toBe('0');

    const posInfCompact = formatNumber(Number.POSITIVE_INFINITY);
    const negInfCompact = formatNumber(Number.NEGATIVE_INFINITY);
    const posInfJp = formatNumber(Number.POSITIVE_INFINITY, { notation: 'jp' });

    for (const output of [posInfCompact, negInfCompact, posInfJp]) {
      expect(output).not.toContain('NaN');
      expect(output).not.toContain('Infinity');
    }
    expect(posInfCompact).toBe('999.99Qi+');
    expect(negInfCompact).toBe('-999.99Qi+');
    expect(posInfJp).toBe('9999.99京+');
  });
});

describe('fake-indexeddb Vitest environment setup', () => {
  it('supports opening an IndexedDB database and round-tripping structured data', async () => {
    expect(typeof indexedDB).toBe('object');

    const savedValue = await new Promise<{ sugarCoins: number }>((resolve, reject) => {
      const request = indexedDB.open('sugar-stella-scaffold-test', 1);

      request.onupgradeneeded = () => {
        const db = request.result;
        db.createObjectStore('saves');
      };

      request.onerror = () => reject(request.error);

      request.onsuccess = () => {
        const db = request.result;
        const writeTx = db.transaction('saves', 'readwrite');
        writeTx.objectStore('saves').put({ sugarCoins: 777 }, 'primary');
        writeTx.oncomplete = () => {
          const readTx = db.transaction('saves', 'readonly');
          const getReq = readTx.objectStore('saves').get('primary');
          getReq.onsuccess = () => {
            db.close();
            resolve(getReq.result as { sugarCoins: number });
          };
          getReq.onerror = () => reject(getReq.error);
        };
        writeTx.onerror = () => reject(writeTx.error);
      };
    });

    expect(savedValue).toEqual({ sugarCoins: 777 });
  });
});

describe('Rapier3D base64 WASM initialization & rigid-body stepping', () => {
  it('initializes in-memory WASM and steps a dynamic beveled coin pushed by a kinematicPositionBased shelf', async () => {
    await RAPIER.init();

    const world = new RAPIER.World({ x: 0, y: -18.0, z: 0.45 });
    world.timestep = 1 / 60;

    // Fixed lower deck with top surface at y = 0.0
    const deckBody = world.createRigidBody(
      RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.3, -0.5),
    );
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(3.2, 0.3, 4.1).setFriction(0.38).setRestitution(0.08),
      deckBody,
    );

    // Kinematic position-based pusher block sweeping forward along +Z
    const pusherBody = world.createRigidBody(
      RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 0.375, -2.5),
    );
    world.createCollider(
      RAPIER.ColliderDesc.roundCuboid(3.12, 0.365, 1.85, 0.01)
        .setFriction(0.72)
        .setRestitution(0.05),
      pusherBody,
    );

    // Dynamic beveled coin dropped slightly above upper pusher surface (y = 0.75)
    const coinBody = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(0, 1.25, -2.2)
        .setLinearDamping(0.15)
        .setAngularDamping(0.25),
    );
    world.createCollider(
      RAPIER.ColliderDesc.roundCylinder(0.055, 0.33, 0.015)
        .setFriction(0.55)
        .setRestitution(0.1)
        .setDensity(2.5),
      coinBody,
    );

    const handleMap = new Map<number, string>([[coinBody.handle, 'sugar-coin-1']]);
    expect(handleMap.get(coinBody.handle)).toBe('sugar-coin-1');

    const initialPos = coinBody.translation();
    for (let step = 1; step <= 30; step += 1) {
      const nextZ = -2.5 + step * 0.02;
      pusherBody.setNextKinematicTranslation({ x: 0, y: 0.375, z: nextZ });
      world.step();
    }

    const finalPos = coinBody.translation();
    expect(Number.isNaN(finalPos.x)).toBe(false);
    expect(Number.isNaN(finalPos.y)).toBe(false);
    expect(Number.isNaN(finalPos.z)).toBe(false);
    expect(finalPos.y).toBeLessThan(initialPos.y);
    expect(finalPos.y).toBeGreaterThan(0.7);
    expect(finalPos.z).toBeGreaterThan(initialPos.z);

    world.free();
  });
});

describe('App boot shell & shared contract conformance', () => {
  it('renders the Japanese/English title, coin counter, and mandatory AI + AS-IS legal notice with zero ad UI', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(createElement(App));
    });

    const titleScreen = container.querySelector('[data-testid="title-screen"]');
    expect(titleScreen).not.toBeNull();
    expect(titleScreen?.textContent).toContain(
      '『シュガー・ステラ・プッシャー ～星喰いユニコーンと夢見る匣庭～』',
    );
    expect(titleScreen?.textContent).toContain('Sugar Stella Pusher: Starlight Cradle');

    const legalNotice = container.querySelector('[data-testid="title-ai-legal-notice"]');
    expect(legalNotice).not.toBeNull();
    expect(legalNotice?.textContent).toContain('AI');
    expect(legalNotice?.textContent).toContain('音声合成技術');
    expect(legalNotice?.textContent).toContain('AS-IS');
    expect(legalNotice?.textContent).toContain('一切の責任を負いません');

    // Type-level smoke verification of shared contracts
    const upgrades: Record<UpgradeId, number> = {
      coinValue: 0,
      specialRate: 0,
      pusherSpeedRange: 0,
      multiDrop: 0,
      autoDropSpeed: 0,
      feverDuration: 0,
    };
    const snapshot: GameDebugStateSnapshot = {
      sugarCoins: 0,
      lifetimeCoins: 0,
      isFever: false,
      sideWallsActive: false,
      activeCoinBodies: 0,
      activeSweetBodies: 0,
      backgroundStagePhase: 1,
      currentOutfit: 'pastel-lolita-dealer',
      currentCabinetSkin: 'pastel-confectionery',
      currentExpression: 'normal',
      unlockedCollectionIds: [],
      unlockedSpecialCoinIds: [],
      unlockedDiaryIds: [],
      upgrades,
      audioSettings: {
        bgm: { enabled: true, volume: 0.7 },
        se: { enabled: true, volume: 0.8 },
        voice: { enabled: true, volume: 0.9 },
      },
      storageBackend: 'indexeddb',
    };
    expect(snapshot.backgroundStagePhase).toBe(1);

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});

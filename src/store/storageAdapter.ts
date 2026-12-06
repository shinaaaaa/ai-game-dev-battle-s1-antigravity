import {
  ALL_CABINET_SKIN_IDS,
  ALL_OUTFIT_IDS,
  ALL_UPGRADE_IDS,
  COLLECTION_MAP,
  DIARY_MAP,
  SPECIAL_COIN_MAP,
  UPGRADE_MAP,
} from '../data';
import type {
  AudioSettings,
  CabinetSkinId,
  ChannelAudioSetting,
  LuluOutfitId,
  PersistedSaveData,
  StorageBackendType,
  UpgradeId,
} from '../types/contracts';

export const DB_NAME = 'sugar-stella-pusher-db';
export const DB_VERSION = 1;
export const STORE_NAME = 'save_v1';
export const PRIMARY_SAVE_KEY = 'primary';
export const LOCAL_STORAGE_KEY = 'sugar_stella_pusher_save_v1';

const MAX_JSON_CHARS = 1_000_000;
const MAX_SAFE_COIN_VALUE = 1e300;
const FORBIDDEN_POLLUTION_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export type SaveValidationResult =
  | { ok: true; data: PersistedSaveData }
  | { ok: false; errorJa: string };

let activeBackend: StorageBackendType = 'indexeddb';
let memoryStoreSnapshot: PersistedSaveData | null = null;
let pendingSaveTimer: ReturnType<typeof setTimeout> | null = null;
let pendingSaveGetter: (() => PersistedSaveData) | null = null;
let pendingOnSaved: ((backend: StorageBackendType) => void) | undefined;
let currentSaveEpoch = 0;

export function getActiveStorageBackend(): StorageBackendType {
  return activeBackend;
}

export function createInitialSaveData(nowMs: number = Date.now()): PersistedSaveData {
  return {
    schemaVersion: 1,
    sugarCoins: 0,
    lifetimeCoins: 0,
    totalDroppedCoins: 0,
    totalFeverCount: 0,
    totalSweetTowersCollected: 0,
    feverGauge: 0,
    autoDropEnabled: false,
    upgrades: {
      coinValue: 0,
      specialRate: 0,
      pusherSpeedRange: 0,
      multiDrop: 0,
      autoDropSpeed: 0,
      feverDuration: 0,
    },
    collectedCounts: {},
    specialCoinCounts: {},
    unlockedDiaryIds: [],
    readDiaryIds: [],
    unlockedOutfits: ['pastel-lolita-dealer'],
    currentOutfit: 'pastel-lolita-dealer',
    unlockedCabinetSkins: ['pastel-confectionery'],
    currentCabinetSkin: 'pastel-confectionery',
    audioSettings: {
      bgm: { enabled: true, volume: 0.65 },
      se: { enabled: true, volume: 0.8 },
      voice: { enabled: true, volume: 0.85 },
    },
    debugModeEnabled: false,
    lastActiveTimestamp: Number.isFinite(nowMs) && nowMs >= 0 ? Math.floor(nowMs) : 0,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function containsForbiddenKeysDeep(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((entry) => containsForbiddenKeysDeep(entry));
  }
  const ownNames = Object.getOwnPropertyNames(value);
  for (const name of ownNames) {
    if (FORBIDDEN_POLLUTION_KEYS.has(name)) {
      return true;
    }
    const child = (value as Record<string, unknown>)[name];
    if (containsForbiddenKeysDeep(child)) {
      return true;
    }
  }
  return false;
}

function isNonNegativeFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function validateChannelAudio(raw: unknown): ChannelAudioSetting | null {
  if (!isPlainObject(raw)) {
    return null;
  }
  if (typeof raw.enabled !== 'boolean') {
    return null;
  }
  if (
    typeof raw.volume !== 'number' ||
    !Number.isFinite(raw.volume) ||
    raw.volume < 0 ||
    raw.volume > 1
  ) {
    return null;
  }
  return {
    enabled: raw.enabled,
    volume: raw.volume,
  };
}

/**
 * Strictly validates an untrusted candidate object into a clean `PersistedSaveData` snapshot.
 */
export function validateSaveObject(candidate: unknown): SaveValidationResult {
  if (containsForbiddenKeysDeep(candidate)) {
    return {
      ok: false,
      errorJa: '不正なプロパティキーが検出されたためセーブデータを拒否しました。',
    };
  }

  if (!isPlainObject(candidate)) {
    return {
      ok: false,
      errorJa: 'セーブデータの形式が正しくありません（オブジェクトではありません）。',
    };
  }

  if (candidate.schemaVersion !== 1) {
    return {
      ok: false,
      errorJa: '対応していないセーブデータバージョン（schemaVersion）です。',
    };
  }

  if (
    !isNonNegativeFiniteNumber(candidate.sugarCoins) ||
    !isNonNegativeFiniteNumber(candidate.lifetimeCoins) ||
    !isNonNegativeFiniteNumber(candidate.totalDroppedCoins) ||
    !isNonNegativeFiniteNumber(candidate.totalFeverCount) ||
    !isNonNegativeFiniteNumber(candidate.totalSweetTowersCollected) ||
    !isNonNegativeFiniteNumber(candidate.feverGauge) ||
    candidate.feverGauge > 100 ||
    !isNonNegativeFiniteNumber(candidate.lastActiveTimestamp)
  ) {
    return {
      ok: false,
      errorJa: 'コイン残高または進行カウンタの数値が不正（負数または非有限値）です。',
    };
  }

  if (
    typeof candidate.autoDropEnabled !== 'boolean' ||
    typeof candidate.debugModeEnabled !== 'boolean'
  ) {
    return {
      ok: false,
      errorJa: 'トグル設定フラグの形式が不正です。',
    };
  }

  // Validate upgrades
  if (!isPlainObject(candidate.upgrades)) {
    return {
      ok: false,
      errorJa: 'アップグレード情報の形式が不正です。',
    };
  }
  const allowedUpgradeSet = new Set<string>(ALL_UPGRADE_IDS);
  for (const key of Object.keys(candidate.upgrades)) {
    if (!allowedUpgradeSet.has(key)) {
      return {
        ok: false,
        errorJa: `未知のアップグレードID（${key}）が含まれています。`,
      };
    }
  }

  const cleanUpgrades: Record<UpgradeId, number> = {
    coinValue: 0,
    specialRate: 0,
    pusherSpeedRange: 0,
    multiDrop: 0,
    autoDropSpeed: 0,
    feverDuration: 0,
  };

  for (const id of ALL_UPGRADE_IDS) {
    const rawLevel = candidate.upgrades[id];
    if (
      typeof rawLevel !== 'number' ||
      !Number.isFinite(rawLevel) ||
      !Number.isInteger(rawLevel) ||
      rawLevel < 0
    ) {
      return {
        ok: false,
        errorJa: `アップグレード（${id}）のレベル値が不正です。`,
      };
    }
    const maxLevel = UPGRADE_MAP[id].maxLevel;
    if (maxLevel !== null && rawLevel > maxLevel) {
      return {
        ok: false,
        errorJa: `アップグレード（${id}）のレベルが上限を超えています。`,
      };
    }
    cleanUpgrades[id] = rawLevel;
  }

  // Validate collectedCounts
  if (!isPlainObject(candidate.collectedCounts)) {
    return {
      ok: false,
      errorJa: 'コレクション所持データの形式が不正です。',
    };
  }
  const cleanCollectedCounts: Record<string, number> = {};
  for (const [id, rawCount] of Object.entries(candidate.collectedCounts)) {
    if (!Object.prototype.hasOwnProperty.call(COLLECTION_MAP, id)) {
      return {
        ok: false,
        errorJa: `未知のコレクションID（${id}）が含まれています。`,
      };
    }
    if (
      typeof rawCount !== 'number' ||
      !Number.isFinite(rawCount) ||
      !Number.isInteger(rawCount) ||
      rawCount < 0
    ) {
      return {
        ok: false,
        errorJa: `コレクション（${id}）の所持数が不正です。`,
      };
    }
    if (rawCount > 0) {
      cleanCollectedCounts[id] = rawCount;
    }
  }

  // Validate specialCoinCounts
  if (!isPlainObject(candidate.specialCoinCounts)) {
    return {
      ok: false,
      errorJa: '特殊コイン獲得データの形式が不正です。',
    };
  }
  const cleanSpecialCoinCounts: Record<string, number> = {};
  for (const [id, rawCount] of Object.entries(candidate.specialCoinCounts)) {
    if (!Object.prototype.hasOwnProperty.call(SPECIAL_COIN_MAP, id)) {
      return {
        ok: false,
        errorJa: `未知の特殊コインID（${id}）が含まれています。`,
      };
    }
    if (
      typeof rawCount !== 'number' ||
      !Number.isFinite(rawCount) ||
      !Number.isInteger(rawCount) ||
      rawCount < 0
    ) {
      return {
        ok: false,
        errorJa: `特殊コイン（${id}）の獲得数が不正です。`,
      };
    }
    if (rawCount > 0) {
      cleanSpecialCoinCounts[id] = rawCount;
    }
  }

  // Validate diary IDs
  if (!Array.isArray(candidate.unlockedDiaryIds) || !Array.isArray(candidate.readDiaryIds)) {
    return {
      ok: false,
      errorJa: '観察記録の解放リスト形式が不正です。',
    };
  }
  const cleanUnlockedDiaries: string[] = [];
  const seenUnlocked = new Set<string>();
  for (const id of candidate.unlockedDiaryIds) {
    if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(DIARY_MAP, id)) {
      return {
        ok: false,
        errorJa: '不正な観察記録IDが含まれています。',
      };
    }
    if (!seenUnlocked.has(id)) {
      seenUnlocked.add(id);
      cleanUnlockedDiaries.push(id);
    }
  }

  const cleanReadDiaries: string[] = [];
  const seenRead = new Set<string>();
  for (const id of candidate.readDiaryIds) {
    if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(DIARY_MAP, id)) {
      return {
        ok: false,
        errorJa: '不正な既読観察記録IDが含まれています。',
      };
    }
    if (!seenRead.has(id)) {
      seenRead.add(id);
      cleanReadDiaries.push(id);
    }
  }

  // Validate outfits
  const validOutfitSet = new Set<string>(ALL_OUTFIT_IDS);
  if (
    typeof candidate.currentOutfit !== 'string' ||
    !validOutfitSet.has(candidate.currentOutfit) ||
    !Array.isArray(candidate.unlockedOutfits) ||
    candidate.unlockedOutfits.length === 0
  ) {
    return {
      ok: false,
      errorJa: '衣装データのIDが不正です。',
    };
  }
  const cleanUnlockedOutfits: LuluOutfitId[] = [];
  const seenOutfits = new Set<LuluOutfitId>();
  for (const rawId of candidate.unlockedOutfits) {
    if (typeof rawId !== 'string' || !validOutfitSet.has(rawId)) {
      return {
        ok: false,
        errorJa: '未知の衣装IDが含まれています。',
      };
    }
    const outfitId = rawId as LuluOutfitId;
    if (!seenOutfits.has(outfitId)) {
      seenOutfits.add(outfitId);
      cleanUnlockedOutfits.push(outfitId);
    }
  }
  if (!seenOutfits.has('pastel-lolita-dealer')) {
    cleanUnlockedOutfits.unshift('pastel-lolita-dealer');
    seenOutfits.add('pastel-lolita-dealer');
  }
  const currentOutfit = candidate.currentOutfit as LuluOutfitId;
  if (!seenOutfits.has(currentOutfit)) {
    return {
      ok: false,
      errorJa: '未解放の衣装が装着中として指定されています。',
    };
  }

  // Validate cabinet skins
  const validSkinSet = new Set<string>(ALL_CABINET_SKIN_IDS);
  if (
    typeof candidate.currentCabinetSkin !== 'string' ||
    !validSkinSet.has(candidate.currentCabinetSkin) ||
    !Array.isArray(candidate.unlockedCabinetSkins) ||
    candidate.unlockedCabinetSkins.length === 0
  ) {
    return {
      ok: false,
      errorJa: '筐体スキンデータのIDが不正です。',
    };
  }
  const cleanUnlockedSkins: CabinetSkinId[] = [];
  const seenSkins = new Set<CabinetSkinId>();
  for (const rawId of candidate.unlockedCabinetSkins) {
    if (typeof rawId !== 'string' || !validSkinSet.has(rawId)) {
      return {
        ok: false,
        errorJa: '未知の筐体スキンIDが含まれています。',
      };
    }
    const skinId = rawId as CabinetSkinId;
    if (!seenSkins.has(skinId)) {
      seenSkins.add(skinId);
      cleanUnlockedSkins.push(skinId);
    }
  }
  if (!seenSkins.has('pastel-confectionery')) {
    cleanUnlockedSkins.unshift('pastel-confectionery');
    seenSkins.add('pastel-confectionery');
  }
  const currentCabinetSkin = candidate.currentCabinetSkin as CabinetSkinId;
  if (!seenSkins.has(currentCabinetSkin)) {
    return {
      ok: false,
      errorJa: '未解放の筐体スキンが装着中として指定されています。',
    };
  }

  // Validate audioSettings
  if (!isPlainObject(candidate.audioSettings)) {
    return {
      ok: false,
      errorJa: 'オーディオ設定の形式が不正です。',
    };
  }
  const bgm = validateChannelAudio(candidate.audioSettings.bgm);
  const se = validateChannelAudio(candidate.audioSettings.se);
  const voice = validateChannelAudio(candidate.audioSettings.voice);
  if (!bgm || !se || !voice) {
    return {
      ok: false,
      errorJa: 'BGM・SE・ボイスの音量設定値が不正です。',
    };
  }
  const cleanAudioSettings: AudioSettings = { bgm, se, voice };

  return {
    ok: true,
    data: {
      schemaVersion: 1,
      sugarCoins: Math.min(candidate.sugarCoins, MAX_SAFE_COIN_VALUE),
      lifetimeCoins: Math.min(candidate.lifetimeCoins, MAX_SAFE_COIN_VALUE),
      totalDroppedCoins: Math.min(
        Math.floor(candidate.totalDroppedCoins),
        MAX_SAFE_COIN_VALUE,
      ),
      totalFeverCount: Math.floor(candidate.totalFeverCount),
      totalSweetTowersCollected: Math.floor(candidate.totalSweetTowersCollected),
      feverGauge: candidate.feverGauge,
      autoDropEnabled: candidate.autoDropEnabled,
      upgrades: cleanUpgrades,
      collectedCounts: cleanCollectedCounts,
      specialCoinCounts: cleanSpecialCoinCounts,
      unlockedDiaryIds: cleanUnlockedDiaries,
      readDiaryIds: cleanReadDiaries,
      unlockedOutfits: cleanUnlockedOutfits,
      currentOutfit,
      unlockedCabinetSkins: cleanUnlockedSkins,
      currentCabinetSkin,
      audioSettings: cleanAudioSettings,
      debugModeEnabled: candidate.debugModeEnabled,
      lastActiveTimestamp: Math.floor(candidate.lastActiveTimestamp),
    },
  };
}

/**
 * Parses and strictly schema-validates a JSON string into `PersistedSaveData` (`F-34`, `E-13`).
 * Rejects `__proto__`, `constructor`, and `prototype` pollution keys, malformed JSON,
 * wrong `schemaVersion`, `NaN`/`Infinity`, negative numbers, and invalid enum IDs.
 */
export function validateAndParseSaveJson(rawJson: string): SaveValidationResult {
  if (typeof rawJson !== 'string' || rawJson.trim().length === 0) {
    return {
      ok: false,
      errorJa: 'セーブデータが空です。JSON文字列を入力してください。',
    };
  }

  if (rawJson.length > MAX_JSON_CHARS) {
    return {
      ok: false,
      errorJa: 'セーブデータのサイズが大きすぎます。',
    };
  }

  if (/"(?:__proto__|constructor|prototype)"\s*:/.test(rawJson)) {
    return {
      ok: false,
      errorJa: '禁止されたキー（__proto__ / constructor / prototype）が含まれています。',
    };
  }

  let forbiddenDetectedInReviver = false;
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson, (key, value: unknown) => {
      if (FORBIDDEN_POLLUTION_KEYS.has(key)) {
        forbiddenDetectedInReviver = true;
        return undefined;
      }
      return value;
    });
  } catch {
    return {
      ok: false,
      errorJa: 'JSONの構文が正しくありません。破損していないか確認してください。',
    };
  }

  if (forbiddenDetectedInReviver) {
    return {
      ok: false,
      errorJa: '禁止されたキー（__proto__ / constructor / prototype）が含まれています。',
    };
  }

  return validateSaveObject(parsed);
}

function cloneSaveData(data: PersistedSaveData): PersistedSaveData {
  return {
    schemaVersion: 1,
    sugarCoins: data.sugarCoins,
    lifetimeCoins: data.lifetimeCoins,
    totalDroppedCoins: data.totalDroppedCoins,
    totalFeverCount: data.totalFeverCount,
    totalSweetTowersCollected: data.totalSweetTowersCollected,
    feverGauge: data.feverGauge,
    autoDropEnabled: data.autoDropEnabled,
    upgrades: { ...data.upgrades },
    collectedCounts: { ...data.collectedCounts },
    specialCoinCounts: { ...data.specialCoinCounts },
    unlockedDiaryIds: [...data.unlockedDiaryIds],
    readDiaryIds: [...data.readDiaryIds],
    unlockedOutfits: [...data.unlockedOutfits],
    currentOutfit: data.currentOutfit,
    unlockedCabinetSkins: [...data.unlockedCabinetSkins],
    currentCabinetSkin: data.currentCabinetSkin,
    audioSettings: {
      bgm: { ...data.audioSettings.bgm },
      se: { ...data.audioSettings.se },
      voice: { ...data.audioSettings.voice },
    },
    debugModeEnabled: data.debugModeEnabled,
    lastActiveTimestamp: data.lastActiveTimestamp,
  };
}

function openSaveDatabase(): Promise<IDBDatabase> {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (
      typeof globalThis.indexedDB !== 'object' ||
      globalThis.indexedDB === null ||
      typeof globalThis.indexedDB.open !== 'function'
    ) {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }

    let request: IDBOpenDBRequest;
    try {
      request = globalThis.indexedDB.open(DB_NAME, DB_VERSION);
    } catch (err) {
      reject(err);
      return;
    }

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onerror = () => {
      reject(request.error ?? new Error('IndexedDB open failed'));
    };

    request.onblocked = () => {
      reject(new Error('IndexedDB open blocked'));
    };

    request.onsuccess = () => {
      resolve(request.result);
    };
  });
}

async function readFromIndexedDB(): Promise<unknown> {
  const db = await openSaveDatabase();
  return new Promise<unknown>((resolve, reject) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(PRIMARY_SAVE_KEY);

      getReq.onsuccess = () => {
        const result: unknown = getReq.result;
        db.close();
        resolve(result);
      };
      getReq.onerror = () => {
        const err = getReq.error ?? new Error('IndexedDB get failed');
        db.close();
        reject(err);
      };
      tx.onerror = () => {
        const err = tx.error ?? new Error('IndexedDB readonly tx failed');
        db.close();
        reject(err);
      };
    } catch (err) {
      db.close();
      reject(err);
    }
  });
}

async function writeToIndexedDB(
  data: PersistedSaveData,
  expectedEpoch: number,
): Promise<boolean> {
  const db = await openSaveDatabase();
  if (expectedEpoch !== currentSaveEpoch) {
    db.close();
    return false;
  }

  return new Promise<boolean>((resolve, reject) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(cloneSaveData(data), PRIMARY_SAVE_KEY);

      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        const err = tx.error ?? new Error('IndexedDB write tx failed');
        db.close();
        reject(err);
      };
      tx.onabort = () => {
        const err = tx.error ?? new Error('IndexedDB write tx aborted');
        db.close();
        reject(err);
      };
    } catch (err) {
      db.close();
      reject(err);
    }
  });
}

async function clearIndexedDBStore(): Promise<boolean> {
  const db = await openSaveDatabase();
  return new Promise<boolean>((resolve, reject) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();

      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        const err = tx.error ?? new Error('IndexedDB clear failed');
        db.close();
        reject(err);
      };
    } catch (err) {
      db.close();
      reject(err);
    }
  });
}

function tryReadLocalStorage(): { ok: true; raw: string | null } | { ok: false } {
  try {
    if (
      typeof globalThis.localStorage !== 'object' ||
      globalThis.localStorage === null ||
      typeof globalThis.localStorage.getItem !== 'function'
    ) {
      return { ok: false };
    }
    return { ok: true, raw: globalThis.localStorage.getItem(LOCAL_STORAGE_KEY) };
  } catch {
    return { ok: false };
  }
}

function tryWriteLocalStorage(data: PersistedSaveData): boolean {
  try {
    if (
      typeof globalThis.localStorage !== 'object' ||
      globalThis.localStorage === null ||
      typeof globalThis.localStorage.setItem !== 'function'
    ) {
      return false;
    }
    globalThis.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function tryRemoveLocalStorage(): boolean {
  try {
    if (
      typeof globalThis.localStorage !== 'object' ||
      globalThis.localStorage === null ||
      typeof globalThis.localStorage.removeItem !== 'function'
    ) {
      return false;
    }
    globalThis.localStorage.removeItem(LOCAL_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

/**
 * Loads persisted save data from IndexedDB first, automatically falling back to
 * `localStorage` and `'memory'` if storage APIs throw `SecurityError` / `InvalidStateError` (`E-12`).
 */
export async function loadPersistedSave(): Promise<{
  data: PersistedSaveData | null;
  backend: StorageBackendType;
}> {
  // 1. Primary: IndexedDB
  try {
    const idbRaw = await readFromIndexedDB();
    activeBackend = 'indexeddb';

    if (idbRaw !== undefined && idbRaw !== null) {
      const validated = validateSaveObject(idbRaw);
      if (validated.ok) {
        return { data: validated.data, backend: 'indexeddb' };
      }
    }

    // Check if an earlier session fell back to localStorage while IDB was blocked
    const lsFallback = tryReadLocalStorage();
    if (lsFallback.ok && lsFallback.raw !== null) {
      const parsedLs = validateAndParseSaveJson(lsFallback.raw);
      if (parsedLs.ok) {
        return { data: parsedLs.data, backend: 'indexeddb' };
      }
    }

    return { data: null, backend: 'indexeddb' };
  } catch {
    // Fall through to localStorage
  }

  // 2. Secondary: localStorage
  const lsResult = tryReadLocalStorage();
  if (lsResult.ok) {
    activeBackend = 'localstorage';
    if (lsResult.raw === null) {
      return { data: null, backend: 'localstorage' };
    }
    const parsed = validateAndParseSaveJson(lsResult.raw);
    return {
      data: parsed.ok ? parsed.data : null,
      backend: 'localstorage',
    };
  }

  // 3. Tertiary: in-memory fallback
  activeBackend = 'memory';
  return {
    data: memoryStoreSnapshot ? cloneSaveData(memoryStoreSnapshot) : null,
    backend: 'memory',
  };
}

/**
 * Immediately persists `data` using the cascading IndexedDB -> `localStorage` -> `'memory'` adapter.
 * Respects `expectedEpoch` so stale writes initiated before `cancelPendingSave()` are safely aborted.
 */
export async function savePersistedDataNow(
  data: PersistedSaveData,
  expectedEpoch: number = currentSaveEpoch,
): Promise<StorageBackendType> {
  if (expectedEpoch !== currentSaveEpoch) {
    return activeBackend;
  }

  const snapshot = cloneSaveData(data);

  // 1. Primary: IndexedDB
  try {
    const committed = await writeToIndexedDB(snapshot, expectedEpoch);
    if (!committed || expectedEpoch !== currentSaveEpoch) {
      return activeBackend;
    }
    activeBackend = 'indexeddb';
    memoryStoreSnapshot = snapshot;
    return 'indexeddb';
  } catch {
    // Fall through to localStorage
  }

  if (expectedEpoch !== currentSaveEpoch) {
    return activeBackend;
  }

  // 2. Secondary: localStorage
  if (tryWriteLocalStorage(snapshot)) {
    activeBackend = 'localstorage';
    memoryStoreSnapshot = snapshot;
    return 'localstorage';
  }

  // 3. Tertiary: memory
  activeBackend = 'memory';
  memoryStoreSnapshot = snapshot;
  return 'memory';
}

/**
 * Cancels any pending debounced autosave timer and advances the save epoch so
 * in-flight pre-reset writes cannot overwrite cleared storage (`E-14`).
 */
export function cancelPendingSave(): void {
  currentSaveEpoch += 1;
  if (pendingSaveTimer !== null) {
    clearTimeout(pendingSaveTimer);
    pendingSaveTimer = null;
  }
  pendingSaveGetter = null;
  pendingOnSaved = undefined;
}

/**
 * Schedules a debounced background save (`delayMs` default `200ms`).
 */
export function scheduleDebouncedSave(
  getData: () => PersistedSaveData,
  delayMs: number = 200,
  onSaved?: (backend: StorageBackendType) => void,
): void {
  pendingSaveGetter = getData;
  pendingOnSaved = onSaved;

  if (pendingSaveTimer !== null) {
    clearTimeout(pendingSaveTimer);
  }

  const scheduledEpoch = currentSaveEpoch;
  pendingSaveTimer = setTimeout(() => {
    pendingSaveTimer = null;
    if (scheduledEpoch !== currentSaveEpoch || !pendingSaveGetter) {
      return;
    }
    const getter = pendingSaveGetter;
    const callback = pendingOnSaved;
    pendingSaveGetter = null;
    pendingOnSaved = undefined;

    const snapshot = getter();
    void savePersistedDataNow(snapshot, scheduledEpoch).then((backend) => {
      if (scheduledEpoch === currentSaveEpoch && callback) {
        callback(backend);
      }
    });
  }, delayMs);
}

/**
 * Flushes any currently scheduled debounced save immediately.
 */
export async function flushPendingSave(): Promise<StorageBackendType | null> {
  if (!pendingSaveGetter) {
    return null;
  }
  const getter = pendingSaveGetter;
  const callback = pendingOnSaved;
  if (pendingSaveTimer !== null) {
    clearTimeout(pendingSaveTimer);
    pendingSaveTimer = null;
  }
  pendingSaveGetter = null;
  pendingOnSaved = undefined;

  const epoch = currentSaveEpoch;
  const backend = await savePersistedDataNow(getter(), epoch);
  if (epoch === currentSaveEpoch && callback) {
    callback(backend);
  }
  return backend;
}

/**
 * Cancels pending saves FIRST and completely wipes IndexedDB, `localStorage`,
 * and in-memory fallback storage (`E-14`).
 */
export async function clearAllPersistedStorage(): Promise<StorageBackendType> {
  cancelPendingSave();
  memoryStoreSnapshot = null;

  const lsCleared = tryRemoveLocalStorage();

  try {
    await clearIndexedDBStore();
    activeBackend = 'indexeddb';
    return 'indexeddb';
  } catch {
    activeBackend = lsCleared ? 'localstorage' : 'memory';
    return activeBackend;
  }
}

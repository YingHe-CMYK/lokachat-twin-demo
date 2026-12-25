/**
 * TianshenNostrChat (v27)
 * 零外部依赖 Nostr NIP-01 / NIP-19 / NIP-07 / WebCrypto AES-256-GCM 端到端加密聊天存储与中继模块
 * - 浏览器原生 WebCrypto (HKDF-SHA-256 + AES-256-GCM + SHA-256 + HMAC-SHA-256)
 * - 兼容 Node.js (>=18) 直接 require 进行自动化测试
 * - 私钥种子与 AES 根密钥完全闭包隔离，仅暴露冻结门面 window.TianshenNostrChat
 */
(function (globalScope) {
  'use strict';

  // =========================================================================
  // 常量与存储命名空间
  // =========================================================================
  const STORAGE_KEYS = Object.freeze({
    IDENTITY: 'tianshen_nostr_v27:identity',
    CONFIG: 'tianshen_nostr_v27:config',
    VAULT: 'tianshen_nostr_v27:vault'
  });

  const DEFAULT_RELAYS = Object.freeze([
    'wss://relay.damus.io',
    'wss://nos.lol',
    'wss://relay.nostr.band'
  ]);

  const ALLOWED_KINDS = Object.freeze([4, 14, 30078]);
  const ALLOWED_MODES = Object.freeze(['vault', 'live-relay']);

  const DEFAULT_CIPHER_NAME = 'nip44-compat-aes256gcm';
  const HKDF_IDENTITY_SALT = 'tianshen-nostr-v27/identity-salt';
  const HKDF_PUBKEY_INFO = 'tianshen-tv/identity/pubkey/v1';
  const HKDF_AES_ROOT_INFO = 'tianshen-tv/identity/aes-root/v1';
  const HKDF_HMAC_SIGN_INFO = 'tianshen-tv/identity/hmac-sign/v1';
  const HKDF_E2EE_INFO = 'tianshen-tv/e2ee/v1';
  const CIPHERTEXT_VERSION_BYTE = 0x02;
  const DEFAULT_RELAY_TIMEOUT_MS = 4500;
  const DEFAULT_MAX_VAULT_SIZE = 500;

  // =========================================================================
  // 跨环境 WebCrypto / 编码 / Storage 工具
  // =========================================================================
  const webCrypto =
    (globalScope && globalScope.crypto) ||
    (typeof crypto !== 'undefined' ? crypto : null);

  if (!webCrypto || !webCrypto.subtle || typeof webCrypto.getRandomValues !== 'function') {
    throw new Error('TianshenNostrChat requires WebCrypto API (crypto.subtle & crypto.getRandomValues).');
  }

  const textEncoder = new TextEncoder();
  const textDecoder = new TextDecoder();

  function utf8Encode(str) {
    return textEncoder.encode(String(str));
  }

  function utf8Decode(bytes) {
    return textDecoder.decode(bytes);
  }

  function bytesToHex(bytes) {
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let out = '';
    for (let i = 0; i < arr.length; i++) {
      out += arr[i].toString(16).padStart(2, '0');
    }
    return out;
  }

  function hexToBytes(hex) {
    if (typeof hex !== 'string' || hex.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(hex)) {
      throw new Error('Invalid hex string');
    }
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) {
      out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return out;
  }

  function isValidHex64(val) {
    return typeof val === 'string' && /^[0-9a-fA-F]{64}$/.test(val);
  }

  function bytesToBase64(bytes) {
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (typeof Buffer !== 'undefined' && typeof btoa === 'undefined') {
      return Buffer.from(arr).toString('base64');
    }
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < arr.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, arr.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  function base64ToBytes(b64) {
    if (typeof b64 !== 'string' || !b64.length) {
      throw new Error('Invalid base64 input');
    }
    if (typeof Buffer !== 'undefined' && typeof atob === 'undefined') {
      return new Uint8Array(Buffer.from(b64, 'base64'));
    }
    const binary = atob(b64);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  }

  function concatBytes() {
    let total = 0;
    for (let i = 0; i < arguments.length; i++) {
      total += arguments[i].length;
    }
    const out = new Uint8Array(total);
    let offset = 0;
    for (let i = 0; i < arguments.length; i++) {
      out.set(arguments[i], offset);
      offset += arguments[i].length;
    }
    return out;
  }

  function getLocalStorageSafe() {
    try {
      if (typeof globalScope !== 'undefined' && globalScope && globalScope.localStorage) {
        return globalScope.localStorage;
      }
      if (typeof localStorage !== 'undefined') {
        return localStorage;
      }
    } catch (_) {
      // 隐私模式或无权限环境忽略
    }
    return null;
  }

  function storageGetJSON(key, fallback) {
    try {
      const ls = getLocalStorageSafe();
      if (!ls) return fallback;
      const raw = ls.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function storageSetJSON(key, value) {
    try {
      const ls = getLocalStorageSafe();
      if (!ls) return false;
      ls.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function storageRemove(key) {
    try {
      const ls = getLocalStorageSafe();
      if (!ls) return false;
      ls.removeItem(key);
      return true;
    } catch (_) {
      return false;
    }
  }

  // =========================================================================
  // 同步 SHA-256 / HMAC-SHA-256 / HKDF-SHA-256（与 WebCrypto 逐字节一致）
  // 仅用于同步初始化身份公钥与同步 roomHash 计算；加解密与事件 ID 均走原生 WebCrypto
  // =========================================================================
  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  function sha256BytesSync(input) {
    const data = input instanceof Uint8Array ? input : utf8Encode(input);
    const len = data.length;
    const bitLenHi = Math.floor((len * 8) / 0x100000000);
    const bitLenLo = (len * 8) >>> 0;
    const paddedLen = ((len + 9 + 63) & ~63);
    const padded = new Uint8Array(paddedLen);
    padded.set(data);
    padded[len] = 0x80;
    const view = new DataView(padded.buffer);
    view.setUint32(paddedLen - 8, bitLenHi, false);
    view.setUint32(paddedLen - 4, bitLenLo, false);

    let h0 = 0x6a09e667;
    let h1 = 0xbb67ae85;
    let h2 = 0x3c6ef372;
    let h3 = 0xa54ff53a;
    let h4 = 0x510e527f;
    let h5 = 0x9b05688c;
    let h6 = 0x1f83d9ab;
    let h7 = 0x5be0cd19;

    const w = new Uint32Array(64);
    for (let offset = 0; offset < paddedLen; offset += 64) {
      for (let i = 0; i < 16; i++) {
        w[i] = view.getUint32(offset + i * 4, false);
      }
      for (let i = 16; i < 64; i++) {
        const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
        const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }

      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;

        h = g;
        g = f;
        f = e;
        e = (d + temp1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) >>> 0;
      }

      h0 = (h0 + a) >>> 0;
      h1 = (h1 + b) >>> 0;
      h2 = (h2 + c) >>> 0;
      h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0;
      h5 = (h5 + f) >>> 0;
      h6 = (h6 + g) >>> 0;
      h7 = (h7 + h) >>> 0;
    }

    const out = new Uint8Array(32);
    const outView = new DataView(out.buffer);
    outView.setUint32(0, h0, false);
    outView.setUint32(4, h1, false);
    outView.setUint32(8, h2, false);
    outView.setUint32(12, h3, false);
    outView.setUint32(16, h4, false);
    outView.setUint32(20, h5, false);
    outView.setUint32(24, h6, false);
    outView.setUint32(28, h7, false);
    return out;
  }

  function sha256HexSync(input) {
    return bytesToHex(sha256BytesSync(input));
  }

  function hmacSha256Sync(keyBytes, messageBytes) {
    const blockSize = 64;
    let key = keyBytes instanceof Uint8Array ? keyBytes : utf8Encode(keyBytes);
    const msg = messageBytes instanceof Uint8Array ? messageBytes : utf8Encode(messageBytes);
    if (key.length > blockSize) {
      key = sha256BytesSync(key);
    }
    const keyBlock = new Uint8Array(blockSize);
    keyBlock.set(key);

    const oKeyPad = new Uint8Array(blockSize);
    const iKeyPad = new Uint8Array(blockSize);
    for (let i = 0; i < blockSize; i++) {
      oKeyPad[i] = keyBlock[i] ^ 0x5c;
      iKeyPad[i] = keyBlock[i] ^ 0x36;
    }
    const inner = sha256BytesSync(concatBytes(iKeyPad, msg));
    return sha256BytesSync(concatBytes(oKeyPad, inner));
  }

  function hkdfSha256Sync(ikmBytes, saltBytes, infoBytes, length) {
    const salt = saltBytes && saltBytes.length ? saltBytes : new Uint8Array(32);
    const info = infoBytes || new Uint8Array(0);
    const prk = hmacSha256Sync(salt, ikmBytes);
    const n = Math.ceil(length / 32);
    const okm = new Uint8Array(n * 32);
    let prev = new Uint8Array(0);
    for (let i = 1; i <= n; i++) {
      const stepInput = concatBytes(prev, info, new Uint8Array([i]));
      prev = hmacSha256Sync(prk, stepInput);
      okm.set(prev, (i - 1) * 32);
    }
    return okm.slice(0, length);
  }

  // =========================================================================
  // 原生 WebCrypto 哈希 / HKDF / HMAC 封装
  // =========================================================================
  async function sha256HexAsync(input) {
    const bytes = input instanceof Uint8Array ? input : utf8Encode(input);
    const digest = await webCrypto.subtle.digest('SHA-256', bytes);
    return bytesToHex(new Uint8Array(digest));
  }

  async function hkdfDeriveBitsWebCrypto(ikmBytes, saltStrOrBytes, infoStrOrBytes, bitLength) {
    const salt = saltStrOrBytes instanceof Uint8Array ? saltStrOrBytes : utf8Encode(saltStrOrBytes);
    const info = infoStrOrBytes instanceof Uint8Array ? infoStrOrBytes : utf8Encode(infoStrOrBytes);
    const baseKey = await webCrypto.subtle.importKey('raw', ikmBytes, 'HKDF', false, ['deriveBits']);
    const bits = await webCrypto.subtle.deriveBits(
      { name: 'HKDF', hash: 'SHA-256', salt, info },
      baseKey,
      bitLength
    );
    return new Uint8Array(bits);
  }

  async function hkdfDeriveAesGcmKeyWebCrypto(aesRootKeyBytes, peerPubkey, infoStr) {
    const salt = utf8Encode(peerPubkey);
    const info = utf8Encode(infoStr || HKDF_E2EE_INFO);
    const baseKey = await webCrypto.subtle.importKey('raw', aesRootKeyBytes, 'HKDF', false, ['deriveKey']);
    return webCrypto.subtle.deriveKey(
      { name: 'HKDF', hash: 'SHA-256', salt, info },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function hmacSha256WebCrypto(keyBytes, messageStr) {
    const key = await webCrypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const sig = await webCrypto.subtle.sign('HMAC', key, utf8Encode(messageStr));
    return new Uint8Array(sig);
  }

  // =========================================================================
  // 纯 JS BIP-173 Bech32（NIP-19 npub 编码器）
  // =========================================================================
  const BECH32_CHARSET = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
  const BECH32_GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];

  function bech32Polymod(values) {
    let chk = 1;
    for (let i = 0; i < values.length; i++) {
      const top = chk >>> 25;
      chk = ((chk & 0x1ffffff) << 5) ^ values[i];
      for (let j = 0; j < 5; j++) {
        if ((top >>> j) & 1) {
          chk ^= BECH32_GEN[j];
        }
      }
    }
    return chk;
  }

  function bech32HrpExpand(hrp) {
    const ret = [];
    for (let i = 0; i < hrp.length; i++) {
      ret.push(hrp.charCodeAt(i) >>> 5);
    }
    ret.push(0);
    for (let i = 0; i < hrp.length; i++) {
      ret.push(hrp.charCodeAt(i) & 31);
    }
    return ret;
  }

  function bech32CreateChecksum(hrp, data) {
    const values = bech32HrpExpand(hrp).concat(data).concat([0, 0, 0, 0, 0, 0]);
    const mod = bech32Polymod(values) ^ 1;
    const ret = [];
    for (let p = 0; p < 6; p++) {
      ret.push((mod >>> (5 * (5 - p))) & 31);
    }
    return ret;
  }

  function convertBits(data, fromBits, toBits, pad) {
    let acc = 0;
    let bits = 0;
    const ret = [];
    const maxv = (1 << toBits) - 1;
    for (let i = 0; i < data.length; i++) {
      const value = data[i];
      if (value < 0 || (value >>> fromBits) !== 0) {
        throw new Error('Invalid data value for Bech32 convertBits');
      }
      acc = (acc << fromBits) | value;
      bits += fromBits;
      while (bits >= toBits) {
        bits -= toBits;
        ret.push((acc >>> bits) & maxv);
      }
    }
    if (pad) {
      if (bits > 0) {
        ret.push((acc << (toBits - bits)) & maxv);
      }
    } else if (bits >= fromBits || ((acc << (toBits - bits)) & maxv)) {
      throw new Error('Invalid padding in Bech32 convertBits');
    }
    return ret;
  }

  function encodeBech32(hrp, dataBytes) {
    const words = convertBits(dataBytes, 8, 5, true);
    const checksum = bech32CreateChecksum(hrp, words);
    const combined = words.concat(checksum);
    let out = hrp + '1';
    for (let i = 0; i < combined.length; i++) {
      out += BECH32_CHARSET[combined[i]];
    }
    return out;
  }

  function encodeNpub(pubkeyHex) {
    if (!isValidHex64(pubkeyHex)) {
      throw new Error('encodeNpub requires a 64-character hex pubkey');
    }
    return encodeBech32('npub', hexToBytes(pubkeyHex.toLowerCase()));
  }

  // =========================================================================
  // 闭包隔离的内部敏感状态（绝不直接暴露）
  // =========================================================================
  let localSeedBytes = null;
  let localAesRootKeyBytes = null;
  let localHmacSignKeyBytes = null;
  let localPubkeyHex = '';
  let localNpub = '';
  let localKeyVersion = 1;
  let localCreatedAt = Date.now();

  let nip07State = {
    connected: false,
    pubkey: '',
    npub: '',
    capabilities: {
      signEvent: false,
      nip44: false,
      nip04: false
    }
  };

  let customCipherAdapter = null;
  let customSignerAdapter = null;
  const listeners = new Set();

  // =========================================================================
  // 配置与 Vault 内存态 + 持久化
  // =========================================================================
  function normalizeRelayUrl(url) {
    if (typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!/^wss?:\/\/[^\s]+$/i.test(trimmed)) return '';
    return trimmed.replace(/\/+$/, '');
  }

  function createDefaultConfig() {
    return {
      mode: 'vault',
      eventKind: 4,
      relayTimeoutMs: DEFAULT_RELAY_TIMEOUT_MS,
      maxVaultSize: DEFAULT_MAX_VAULT_SIZE,
      relays: DEFAULT_RELAYS.map((url) => ({
        url,
        enabled: true,
        lastStatus: 'idle',
        lastMessage: '',
        lastUpdatedAt: null
      }))
    };
  }

  function loadConfig() {
    const def = createDefaultConfig();
    const saved = storageGetJSON(STORAGE_KEYS.CONFIG, null);
    if (!saved || typeof saved !== 'object') return def;

    const mode = ALLOWED_MODES.includes(saved.mode) ? saved.mode : def.mode;
    const kindNum = Number(saved.eventKind);
    const eventKind = ALLOWED_KINDS.includes(kindNum) ? kindNum : def.eventKind;
    const relayTimeoutMs =
      typeof saved.relayTimeoutMs === 'number' && saved.relayTimeoutMs >= 500 && saved.relayTimeoutMs <= 30000
        ? saved.relayTimeoutMs
        : def.relayTimeoutMs;
    const maxVaultSize =
      typeof saved.maxVaultSize === 'number' && saved.maxVaultSize >= 10 && saved.maxVaultSize <= 5000
        ? Math.floor(saved.maxVaultSize)
        : def.maxVaultSize;

    let relays = def.relays;
    if (Array.isArray(saved.relays)) {
      const seen = new Set();
      const parsed = [];
      for (let i = 0; i < saved.relays.length; i++) {
        const item = saved.relays[i];
        const rawUrl = typeof item === 'string' ? item : item && item.url;
        const url = normalizeRelayUrl(rawUrl);
        if (!url || seen.has(url)) continue;
        seen.add(url);
        parsed.push({
          url,
          enabled: typeof item === 'object' && item !== null ? item.enabled !== false : true,
          lastStatus: (item && typeof item.lastStatus === 'string') ? item.lastStatus : 'idle',
          lastMessage: (item && typeof item.lastMessage === 'string') ? item.lastMessage : '',
          lastUpdatedAt: (item && typeof item.lastUpdatedAt === 'number') ? item.lastUpdatedAt : null
        });
      }
      relays = parsed;
    }

    return { mode, eventKind, relayTimeoutMs, maxVaultSize, relays };
  }

  let config = loadConfig();

  function persistConfig() {
    storageSetJSON(STORAGE_KEYS.CONFIG, config);
  }

  function loadVault() {
    const saved = storageGetJSON(STORAGE_KEYS.VAULT, []);
    if (!Array.isArray(saved)) return [];
    return saved.filter((rec) => rec && rec.event && typeof rec.event.id === 'string');
  }

  let vault = loadVault();

  function persistVault() {
    if (vault.length > config.maxVaultSize) {
      vault = vault.slice(vault.length - config.maxVaultSize);
    }
    storageSetJSON(STORAGE_KEYS.VAULT, vault);
  }

  // =========================================================================
  // 本地临时身份派生（同步初始化 + WebCrypto 异步派生一致）
  // =========================================================================
  function deriveLocalIdentitySyncFromSeed(seedBytes) {
    const salt = utf8Encode(HKDF_IDENTITY_SALT);
    const pubBytes = hkdfSha256Sync(seedBytes, salt, utf8Encode(HKDF_PUBKEY_INFO), 32);
    const aesRoot = hkdfSha256Sync(seedBytes, salt, utf8Encode(HKDF_AES_ROOT_INFO), 32);
    const hmacSign = hkdfSha256Sync(seedBytes, salt, utf8Encode(HKDF_HMAC_SIGN_INFO), 32);
    const pubkeyHex = bytesToHex(pubBytes);
    const npub = encodeNpub(pubkeyHex);
    return { pubkeyHex, npub, aesRoot, hmacSign };
  }

  async function deriveLocalIdentityWebCryptoFromSeed(seedBytes) {
    const pubBytes = await hkdfDeriveBitsWebCrypto(seedBytes, HKDF_IDENTITY_SALT, HKDF_PUBKEY_INFO, 256);
    const aesRoot = await hkdfDeriveBitsWebCrypto(seedBytes, HKDF_IDENTITY_SALT, HKDF_AES_ROOT_INFO, 256);
    const hmacSign = await hkdfDeriveBitsWebCrypto(seedBytes, HKDF_IDENTITY_SALT, HKDF_HMAC_SIGN_INFO, 256);
    const pubkeyHex = bytesToHex(pubBytes);
    const npub = encodeNpub(pubkeyHex);
    return { pubkeyHex, npub, aesRoot, hmacSign };
  }

  function persistLocalIdentity() {
    storageSetJSON(STORAGE_KEYS.IDENTITY, {
      v: 1,
      seedHex: bytesToHex(localSeedBytes),
      keyVersion: localKeyVersion,
      createdAt: localCreatedAt
    });
  }

  function initLocalIdentitySync() {
    const saved = storageGetJSON(STORAGE_KEYS.IDENTITY, null);
    if (saved && typeof saved.seedHex === 'string' && isValidHex64(saved.seedHex)) {
      localSeedBytes = hexToBytes(saved.seedHex);
      localKeyVersion = typeof saved.keyVersion === 'number' && saved.keyVersion >= 1 ? saved.keyVersion : 1;
      localCreatedAt = typeof saved.createdAt === 'number' ? saved.createdAt : Date.now();
    } else {
      localSeedBytes = new Uint8Array(32);
      webCrypto.getRandomValues(localSeedBytes);
      localKeyVersion = 1;
      localCreatedAt = Date.now();
      persistLocalIdentity();
    }
    const derived = deriveLocalIdentitySyncFromSeed(localSeedBytes);
    localPubkeyHex = derived.pubkeyHex;
    localNpub = derived.npub;
    localAesRootKeyBytes = derived.aesRoot;
    localHmacSignKeyBytes = derived.hmacSign;
  }

  initLocalIdentitySync();

  // =========================================================================
  // 订阅通知与只读快照辅助
  // =========================================================================
  function cloneEvent(ev) {
    if (!ev || typeof ev !== 'object') return null;
    return {
      id: ev.id,
      pubkey: ev.pubkey,
      created_at: ev.created_at,
      kind: ev.kind,
      tags: Array.isArray(ev.tags) ? ev.tags.map((t) => (Array.isArray(t) ? t.slice() : [])) : [],
      content: ev.content,
      sig: ev.sig
    };
  }

  function cloneRecord(rec) {
    if (!rec || typeof rec !== 'object') return null;
    return {
      id: rec.id,
      roomId: rec.roomId,
      roomHash: rec.roomHash,
      topicHash: rec.topicHash,
      peerPubkey: rec.peerPubkey,
      cipher: rec.cipher,
      sigMode: rec.sigMode,
      keyVersion: rec.keyVersion,
      relayStatus: rec.relayStatus,
      fallbackReason: rec.fallbackReason || null,
      relayResults: Array.isArray(rec.relayResults)
        ? rec.relayResults.map((r) => ({ ...r }))
        : [],
      savedAt: rec.savedAt,
      event: cloneEvent(rec.event)
    };
  }

  function getActiveSigMode() {
    if (customSignerAdapter) {
      return customSignerAdapter.name || 'custom-signer';
    }
    if (nip07State.connected && nip07State.capabilities.signEvent) {
      return 'nip07';
    }
    return 'local-hmac-preview';
  }

  function getActiveCipherName() {
    if (customCipherAdapter) {
      return customCipherAdapter.name || 'custom-cipher';
    }
    return DEFAULT_CIPHER_NAME;
  }

  function getActiveIdentitySnapshot() {
    const usingNip07 = nip07State.connected && isValidHex64(nip07State.pubkey);
    const pubkey = usingNip07 ? nip07State.pubkey : localPubkeyHex;
    const npub = usingNip07 ? nip07State.npub : localNpub;
    return {
      pubkey,
      npub,
      source: customSignerAdapter
        ? 'custom-signer'
        : usingNip07
          ? 'nip07'
          : 'local-ephemeral',
      nip07Connected: usingNip07,
      nip07Capabilities: { ...nip07State.capabilities },
      sigMode: getActiveSigMode(),
      cipherName: getActiveCipherName(),
      keyVersion: localKeyVersion,
      createdAt: localCreatedAt,
      localPubkey: localPubkeyHex,
      localNpub
    };
  }

  function getConfigSnapshot() {
    return {
      mode: config.mode,
      eventKind: config.eventKind,
      relayTimeoutMs: config.relayTimeoutMs,
      maxVaultSize: config.maxVaultSize,
      cipherName: getActiveCipherName(),
      sigMode: getActiveSigMode(),
      relays: config.relays.map((r) => ({ ...r }))
    };
  }

  function notifySubscribers(changeType, detail) {
    const payload = {
      type: changeType,
      timestamp: Date.now(),
      detail: detail || null,
      identity: getActiveIdentitySnapshot(),
      config: getConfigSnapshot()
    };
    listeners.forEach((fn) => {
      try {
        fn(payload);
      } catch (_) {
        // 单个订阅者异常不影响其他监听者
      }
    });
  }

  // =========================================================================
  // NIP-01 Event ID 与签名层
  // =========================================================================
  function serializeNip01Event(ev) {
    return JSON.stringify([
      0,
      ev.pubkey,
      ev.created_at,
      ev.kind,
      ev.tags,
      ev.content
    ]);
  }

  async function computeNip01EventId(ev) {
    return sha256HexAsync(serializeNip01Event(ev));
  }

  async function signEventInternal(unsignedEvent) {
    const eventId = await computeNip01EventId(unsignedEvent);
    const eventWithId = { ...unsignedEvent, id: eventId };

    // 1. 优先外部注入 signerAdapter
    if (customSignerAdapter && typeof customSignerAdapter.signEvent === 'function') {
      const signed = await customSignerAdapter.signEvent(cloneEvent(eventWithId));
      const finalPubkey = (signed && isValidHex64(signed.pubkey)) ? signed.pubkey.toLowerCase() : eventWithId.pubkey;
      const baseForId = {
        pubkey: finalPubkey,
        created_at: signed && typeof signed.created_at === 'number' ? signed.created_at : eventWithId.created_at,
        kind: signed && typeof signed.kind === 'number' ? signed.kind : eventWithId.kind,
        tags: signed && Array.isArray(signed.tags) ? signed.tags : eventWithId.tags,
        content: signed && typeof signed.content === 'string' ? signed.content : eventWithId.content
      };
      const verifiedId = await computeNip01EventId(baseForId);
      return {
        event: {
          id: verifiedId,
          ...baseForId,
          sig: signed && typeof signed.sig === 'string' ? signed.sig : ''
        },
        sigMode: customSignerAdapter.name || 'custom-signer'
      };
    }

    // 2. 其次已连接的 NIP-07 扩展
    const nostrExt = getNostrExtension();
    if (nip07State.connected && nostrExt && typeof nostrExt.signEvent === 'function') {
      const signed = await nostrExt.signEvent(cloneEvent(eventWithId));
      const finalPubkey = (signed && isValidHex64(signed.pubkey)) ? signed.pubkey.toLowerCase() : eventWithId.pubkey;
      const baseForId = {
        pubkey: finalPubkey,
        created_at: signed && typeof signed.created_at === 'number' ? signed.created_at : eventWithId.created_at,
        kind: signed && typeof signed.kind === 'number' ? signed.kind : eventWithId.kind,
        tags: signed && Array.isArray(signed.tags) ? signed.tags : eventWithId.tags,
        content: signed && typeof signed.content === 'string' ? signed.content : eventWithId.content
      };
      const verifiedId = await computeNip01EventId(baseForId);
      return {
        event: {
          id: verifiedId,
          ...baseForId,
          sig: signed && typeof signed.sig === 'string' ? signed.sig : ''
        },
        sigMode: 'nip07'
      };
    }

    // 3. 本地确定性 HMAC-SHA-256 双块 128 位 hex 预览签名
    const block0 = await hmacSha256WebCrypto(localHmacSignKeyBytes, eventId + '|0');
    const block1 = await hmacSha256WebCrypto(localHmacSignKeyBytes, eventId + '|1');
    const sig = bytesToHex(block0) + bytesToHex(block1);
    return {
      event: {
        ...eventWithId,
        sig
      },
      sigMode: 'local-hmac-preview'
    };
  }

  // =========================================================================
  // 端到端加密引擎（WebCrypto AES-256-GCM + 可热插拔适配器）
  // =========================================================================
  function buildAadBytes(roomId, peerPubkey, kind) {
    return utf8Encode(`${roomId}|${peerPubkey}|${kind}`);
  }

  async function encryptWithBuiltinAesGcm(plaintextJson, ctx) {
    const aesKey = await hkdfDeriveAesGcmKeyWebCrypto(
      localAesRootKeyBytes,
      ctx.peerPubkey,
      HKDF_E2EE_INFO
    );
    const iv = new Uint8Array(12);
    webCrypto.getRandomValues(iv);
    const aad = buildAadBytes(ctx.roomId, ctx.peerPubkey, ctx.kind);
    const cipherBuf = await webCrypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData: aad },
      aesKey,
      utf8Encode(plaintextJson)
    );
    const cipherBytes = new Uint8Array(cipherBuf);
    const packed = new Uint8Array(1 + 12 + cipherBytes.length);
    packed[0] = CIPHERTEXT_VERSION_BYTE;
    packed.set(iv, 1);
    packed.set(cipherBytes, 13);
    return {
      content: bytesToBase64(packed),
      cipher: DEFAULT_CIPHER_NAME
    };
  }

  async function decryptWithBuiltinAesGcm(ciphertextB64, ctx) {
    let packed;
    try {
      packed = base64ToBytes(ciphertextB64);
    } catch (_) {
      return { ok: false, reason: 'INVALID_CIPHERTEXT_FORMAT' };
    }
    if (packed.length < 1 + 12 + 16 || packed[0] !== CIPHERTEXT_VERSION_BYTE) {
      return { ok: false, reason: 'INVALID_CIPHERTEXT_FORMAT' };
    }
    const iv = packed.subarray(1, 13);
    const cipherBytes = packed.subarray(13);
    const aad = buildAadBytes(ctx.roomId, ctx.peerPubkey, ctx.kind);
    try {
      const aesKey = await hkdfDeriveAesGcmKeyWebCrypto(
        localAesRootKeyBytes,
        ctx.peerPubkey,
        HKDF_E2EE_INFO
      );
      const plainBuf = await webCrypto.subtle.decrypt(
        { name: 'AES-GCM', iv, additionalData: aad },
        aesKey,
        cipherBytes
      );
      return {
        ok: true,
        plaintextJson: utf8Decode(new Uint8Array(plainBuf))
      };
    } catch (_) {
      return { ok: false, reason: 'DECRYPT_FAILED_WRONG_KEY' };
    }
  }

  async function encryptPayload(plaintextJson, ctx) {
    if (customCipherAdapter && typeof customCipherAdapter.encrypt === 'function') {
      const content = await customCipherAdapter.encrypt(plaintextJson, { ...ctx });
      return {
        content: String(content),
        cipher: customCipherAdapter.name || 'custom-cipher'
      };
    }
    return encryptWithBuiltinAesGcm(plaintextJson, ctx);
  }

  async function decryptPayload(ciphertext, cipherName, ctx) {
    if (
      customCipherAdapter &&
      typeof customCipherAdapter.decrypt === 'function' &&
      (!cipherName || cipherName === (customCipherAdapter.name || 'custom-cipher'))
    ) {
      try {
        const decrypted = await customCipherAdapter.decrypt(ciphertext, { ...ctx });
        return { ok: true, plaintextJson: String(decrypted) };
      } catch (_) {
        return { ok: false, reason: 'DECRYPT_FAILED_WRONG_KEY' };
      }
    }
    return decryptWithBuiltinAesGcm(ciphertext, ctx);
  }

  // =========================================================================
  // NIP-07 浏览器扩展探测与连接
  // =========================================================================
  function getNostrExtension() {
    if (typeof window !== 'undefined' && window && window.nostr) {
      return window.nostr;
    }
    if (globalScope && globalScope.nostr) {
      return globalScope.nostr;
    }
    return null;
  }

  async function connectNip07() {
    const ext = getNostrExtension();
    if (!ext || typeof ext.getPublicKey !== 'function') {
      return {
        ok: false,
        reason: 'NO_NIP07_EXTENSION',
        message: '未检测到 NIP-07 浏览器扩展（如 Alby / nos2x），当前已启用本地临时加密密钥'
      };
    }
    try {
      const rawPubkey = await ext.getPublicKey();
      if (!isValidHex64(rawPubkey)) {
        return {
          ok: false,
          reason: 'INVALID_NIP07_PUBKEY',
          message: 'NIP-07 扩展返回的公钥格式无效，当前保持使用本地临时加密密钥'
        };
      }
      const pubkey = rawPubkey.toLowerCase();
      const npub = encodeNpub(pubkey);
      nip07State = {
        connected: true,
        pubkey,
        npub,
        capabilities: {
          signEvent: typeof ext.signEvent === 'function',
          nip44: !!(ext.nip44 && typeof ext.nip44.encrypt === 'function' && typeof ext.nip44.decrypt === 'function'),
          nip04: !!(ext.nip04 && typeof ext.nip04.encrypt === 'function' && typeof ext.nip04.decrypt === 'function')
        }
      };
      notifySubscribers('nip07-connected', { pubkey, npub });
      return {
        ok: true,
        identity: getActiveIdentitySnapshot()
      };
    } catch (err) {
      return {
        ok: false,
        reason: 'NIP07_CONNECT_FAILED',
        message: (err && err.message) ? `NIP-07 连接失败：${err.message}` : 'NIP-07 扩展拒绝了授权请求'
      };
    }
  }

  function disconnectNip07() {
    const wasConnected = nip07State.connected;
    nip07State = {
      connected: false,
      pubkey: '',
      npub: '',
      capabilities: {
        signEvent: false,
        nip44: false,
        nip04: false
      }
    };
    if (wasConnected) {
      notifySubscribers('nip07-disconnected', null);
    }
    return {
      ok: true,
      identity: getActiveIdentitySnapshot()
    };
  }

  async function rotateLocalIdentity(opts) {
    const options = opts && typeof opts === 'object' ? opts : {};
    const previousPubkey = localPubkeyHex;
    const previousNpub = localNpub;

    const nextSeed = new Uint8Array(32);
    webCrypto.getRandomValues(nextSeed);
    const derived = await deriveLocalIdentityWebCryptoFromSeed(nextSeed);

    localSeedBytes = nextSeed;
    localPubkeyHex = derived.pubkeyHex;
    localNpub = derived.npub;
    localAesRootKeyBytes = derived.aesRoot;
    localHmacSignKeyBytes = derived.hmacSign;
    localKeyVersion += 1;
    localCreatedAt = Date.now();
    persistLocalIdentity();

    if (options.clearVault === true) {
      vault = [];
      persistVault();
    }

    notifySubscribers('identity-rotated', {
      previousPubkey,
      previousNpub,
      keyVersion: localKeyVersion
    });

    return {
      ok: true,
      previousPubkey,
      previousNpub,
      vaultPreserved: options.clearVault !== true,
      identity: getActiveIdentitySnapshot()
    };
  }

  // =========================================================================
  // 中继网络层（Relay Pool + 4500ms 超时 + 优雅降级）
  // =========================================================================
  function getWebSocketConstructor() {
    if (typeof WebSocket !== 'undefined') return WebSocket;
    if (globalScope && typeof globalScope.WebSocket === 'function') return globalScope.WebSocket;
    return null;
  }

  function publishEventToSingleRelay(relayObj, event, timeoutMs) {
    return new Promise((resolve) => {
      const startedAt = Date.now();
      const WS = getWebSocketConstructor();
      if (!WS) {
        const res = {
          url: relayObj.url,
          ok: false,
          status: 'unsupported',
          message: '当前运行环境不支持 WebSocket',
          latencyMs: 0
        };
        relayObj.lastStatus = 'error';
        relayObj.lastMessage = res.message;
        relayObj.lastUpdatedAt = Date.now();
        resolve(res);
        return;
      }

      let settled = false;
      let ws = null;
      let timer = null;

      function finish(ok, status, message) {
        if (settled) return;
        settled = true;
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        try {
          if (ws && (ws.readyState === 0 || ws.readyState === 1)) {
            ws.close();
          }
        } catch (_) {
          // 忽略关闭异常
        }
        const latencyMs = Date.now() - startedAt;
        relayObj.lastStatus = ok ? 'ok' : status;
        relayObj.lastMessage = message || '';
        relayObj.lastUpdatedAt = Date.now();
        resolve({
          url: relayObj.url,
          ok,
          status,
          message: message || '',
          latencyMs
        });
      }

      timer = setTimeout(() => {
        finish(false, 'timeout', `中继响应超时 (${timeoutMs}ms)`);
      }, timeoutMs);

      try {
        ws = new WS(relayObj.url);
      } catch (err) {
        finish(false, 'connect-error', (err && err.message) || '无法建立 WebSocket 连接');
        return;
      }

      ws.onopen = function () {
        try {
          ws.send(JSON.stringify(['EVENT', event]));
        } catch (err) {
          finish(false, 'send-error', (err && err.message) || '发送 EVENT 失败');
        }
      };

      ws.onmessage = function (msgEvent) {
        try {
          const raw = typeof msgEvent.data === 'string' ? msgEvent.data : '';
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed[0] === 'OK' && parsed[1] === event.id) {
            const accepted = Boolean(parsed[2]);
            const reason = typeof parsed[3] === 'string' ? parsed[3] : '';
            finish(accepted, accepted ? 'ok' : 'rejected', reason || (accepted ? 'accepted' : 'relay rejected event'));
          } else if (Array.isArray(parsed) && parsed[0] === 'NOTICE') {
            const notice = typeof parsed[1] === 'string' ? parsed[1] : 'relay notice';
            finish(false, 'notice', notice);
          }
        } catch (_) {
          // 忽略非 JSON 或无关消息，继续等待 OK 或超时
        }
      };

      ws.onerror = function () {
        finish(false, 'network-error', '中继网络错误或连接被拒绝');
      };

      ws.onclose = function (closeEv) {
        if (!settled) {
          const code = closeEv && typeof closeEv.code === 'number' ? closeEv.code : 0;
          finish(false, 'closed', `连接提前关闭 (code=${code})`);
        }
      };
    });
  }

  async function broadcastEventToEnabledRelays(event) {
    const enabled = config.relays.filter((r) => r.enabled);
    if (!enabled.length) {
      return {
        relayStatus: 'fallback-vault',
        fallbackReason: 'NO_ENABLED_RELAYS',
        relayResults: []
      };
    }

    const results = await Promise.all(
      enabled.map((relayObj) =>
        publishEventToSingleRelay(relayObj, event, config.relayTimeoutMs).catch((err) => ({
          url: relayObj.url,
          ok: false,
          status: 'error',
          message: (err && err.message) || 'unknown relay error',
          latencyMs: 0
        }))
      )
    );
    persistConfig();

    const acceptedCount = results.filter((r) => r.ok).length;
    if (acceptedCount > 0) {
      return {
        relayStatus: 'published',
        fallbackReason: null,
        relayResults: results
      };
    }

    const firstMsg = results.map((r) => `${r.url}: ${r.message || r.status}`).join('; ');
    return {
      relayStatus: 'fallback-vault',
      fallbackReason: firstMsg || 'ALL_RELAYS_FAILED',
      relayResults: results
    };
  }

  async function flushPendingToRelays() {
    const pending = vault.filter((rec) => rec.relayStatus !== 'published');
    if (!pending.length) {
      return {
        ok: true,
        attempted: 0,
        published: 0,
        fallback: 0,
        results: []
      };
    }

    let published = 0;
    let fallback = 0;
    const summary = [];

    for (let i = 0; i < pending.length; i++) {
      const rec = pending[i];
      const outcome = await broadcastEventToEnabledRelays(rec.event);
      rec.relayStatus = outcome.relayStatus;
      rec.fallbackReason = outcome.fallbackReason;
      rec.relayResults = outcome.relayResults;
      if (outcome.relayStatus === 'published') {
        published += 1;
      } else {
        fallback += 1;
      }
      summary.push({
        id: rec.id,
        relayStatus: rec.relayStatus,
        fallbackReason: rec.fallbackReason,
        relayResults: rec.relayResults.map((r) => ({ ...r }))
      });
    }

    persistVault();
    notifySubscribers('relays-flushed', {
      attempted: pending.length,
      published,
      fallback
    });

    return {
      ok: published > 0 || pending.length === 0,
      attempted: pending.length,
      published,
      fallback,
      results: summary
    };
  }

  // =========================================================================
  // 核心加密写入与解密读取 API
  // =========================================================================
  function resolveSpeakerFields(speaker, explicitSpeakerKey) {
    if (speaker && typeof speaker === 'object') {
      const name = String(speaker.name || speaker.label || speaker.displayName || speaker.key || speaker.id || 'Anonymous');
      const key = String(explicitSpeakerKey || speaker.key || speaker.id || name);
      return { speakerKey: key, speakerName: name };
    }
    const name = String(speaker || 'Anonymous');
    const key = String(explicitSpeakerKey || name);
    return { speakerKey: key, speakerName: name };
  }

  async function resolveActivePubkeyForEvent() {
    if (customSignerAdapter && typeof customSignerAdapter.getPublicKey === 'function') {
      const pk = await customSignerAdapter.getPublicKey();
      if (isValidHex64(pk)) return pk.toLowerCase();
    }
    if (nip07State.connected && isValidHex64(nip07State.pubkey)) {
      return nip07State.pubkey.toLowerCase();
    }
    return localPubkeyHex;
  }

  async function saveEncryptedMessage(params) {
    const input = params && typeof params === 'object' ? params : {};
    const effectiveRoomId = String(input.roomId || 'default');
    const effectiveTopic = String(input.topic || '');
    const effectiveText = String(input.text === undefined || input.text === null ? '' : input.text);
    const { speakerKey, speakerName } = resolveSpeakerFields(input.speaker, input.speakerKey);

    const requestedKind = input.kind !== undefined ? Number(input.kind) : config.eventKind;
    const effectiveKind = ALLOWED_KINDS.includes(requestedKind) ? requestedKind : config.eventKind;

    const ts = typeof input.ts === 'number' ? input.ts : Date.now();
    const createdAt = Math.floor(ts / 1000);
    const activePubkey = await resolveActivePubkeyForEvent();
    const effectivePeerPubkey = isValidHex64(input.peerPubkey)
      ? input.peerPubkey.toLowerCase()
      : activePubkey;

    const payloadObj = {
      v: 1,
      roomId: effectiveRoomId,
      topic: effectiveTopic,
      speakerKey,
      speakerName,
      text: effectiveText,
      ts
    };
    const plaintextJson = JSON.stringify(payloadObj);

    // 16 位 SHA-256 截断哈希，确保 tags 不泄露任何 room / topic 明文
    const [roomFullHash, topicFullHash] = await Promise.all([
      sha256HexAsync(effectiveRoomId),
      sha256HexAsync(effectiveTopic)
    ]);
    const roomHash = roomFullHash.slice(0, 16);
    const topicHash = topicFullHash.slice(0, 16);

    const encCtx = {
      roomId: effectiveRoomId,
      roomHash,
      peerPubkey: effectivePeerPubkey,
      pubkey: activePubkey,
      kind: effectiveKind
    };
    const encrypted = await encryptPayload(plaintextJson, encCtx);

    const tags = [
      ['p', effectivePeerPubkey],
      ['room', roomHash],
      ['topic', topicHash],
      ['cipher', encrypted.cipher]
    ];
    if (effectiveKind === 30078) {
      tags.push(['d', roomHash]);
    }

    const unsignedEvent = {
      pubkey: activePubkey,
      created_at: createdAt,
      kind: effectiveKind,
      tags,
      content: encrypted.content
    };

    const signedResult = await signEventInternal(unsignedEvent);
    const signedEvent = signedResult.event;

    // 落盘记录绝不包含 text / topic / speakerName 明文
    const record = {
      id: signedEvent.id,
      roomId: effectiveRoomId,
      roomHash,
      topicHash,
      peerPubkey: effectivePeerPubkey,
      cipher: encrypted.cipher,
      sigMode: signedResult.sigMode,
      keyVersion: localKeyVersion,
      relayStatus: 'vault-sealed',
      fallbackReason: null,
      relayResults: [],
      savedAt: ts,
      event: signedEvent
    };

    vault.push(record);
    persistVault();

    if (config.mode === 'live-relay') {
      const outcome = await broadcastEventToEnabledRelays(signedEvent);
      record.relayStatus = outcome.relayStatus;
      record.fallbackReason = outcome.fallbackReason;
      record.relayResults = outcome.relayResults;
      persistVault();
    }

    const recordSnapshot = cloneRecord(record);
    notifySubscribers('message-saved', { id: record.id, relayStatus: record.relayStatus });

    return {
      ok: true,
      id: signedEvent.id,
      event: cloneEvent(signedEvent),
      record: recordSnapshot,
      relayStatus: record.relayStatus,
      fallbackReason: record.fallbackReason,
      relayResults: recordSnapshot.relayResults
    };
  }

  function findTagValue(tags, name) {
    if (!Array.isArray(tags)) return '';
    for (let i = 0; i < tags.length; i++) {
      const t = tags[i];
      if (Array.isArray(t) && t[0] === name && typeof t[1] === 'string') {
        return t[1];
      }
    }
    return '';
  }

  async function decryptEvent(eventOrRecord, options) {
    const opts = options && typeof options === 'object' ? options : {};
    if (!eventOrRecord || typeof eventOrRecord !== 'object') {
      return {
        ok: false,
        verifiedId: false,
        cipher: '',
        plaintext: null,
        payload: null,
        reason: 'INVALID_EVENT'
      };
    }

    const isRecordWrapper = Boolean(eventOrRecord.event && typeof eventOrRecord.event === 'object');
    const ev = isRecordWrapper ? eventOrRecord.event : eventOrRecord;
    const recordMeta = isRecordWrapper
      ? eventOrRecord
      : vault.find((r) => r.id === ev.id) || null;

    if (
      !ev ||
      typeof ev.pubkey !== 'string' ||
      typeof ev.content !== 'string' ||
      typeof ev.kind !== 'number' ||
      !Array.isArray(ev.tags)
    ) {
      return {
        ok: false,
        verifiedId: false,
        cipher: '',
        plaintext: null,
        payload: null,
        reason: 'INVALID_EVENT'
      };
    }

    const computedId = await computeNip01EventId(ev);
    const verifiedId = computedId === ev.id;

    const cipherName =
      findTagValue(ev.tags, 'cipher') ||
      (recordMeta && recordMeta.cipher) ||
      DEFAULT_CIPHER_NAME;

    const peerPubkey =
      opts.peerPubkey ||
      findTagValue(ev.tags, 'p') ||
      (recordMeta && recordMeta.peerPubkey) ||
      ev.pubkey;

    const roomTagHash = findTagValue(ev.tags, 'room');
    let roomId = opts.roomId || (recordMeta && recordMeta.roomId) || '';
    if (!roomId && roomTagHash) {
      const matched = vault.find((r) => r.roomHash === roomTagHash);
      if (matched && matched.roomId) {
        roomId = matched.roomId;
      }
    }
    if (!roomId) {
      roomId = 'default';
    }

    const decCtx = {
      roomId,
      roomHash: roomTagHash || (recordMeta && recordMeta.roomHash) || '',
      peerPubkey,
      pubkey: ev.pubkey,
      kind: ev.kind
    };

    const decRes = await decryptPayload(ev.content, cipherName, decCtx);
    if (!decRes.ok) {
      return {
        ok: false,
        verifiedId,
        cipher: cipherName,
        plaintext: null,
        payload: null,
        reason: decRes.reason || 'DECRYPT_FAILED_WRONG_KEY'
      };
    }

    let payload = null;
    let plaintext = decRes.plaintextJson;
    try {
      const parsed = JSON.parse(decRes.plaintextJson);
      if (parsed && typeof parsed === 'object') {
        payload = parsed;
        if (typeof parsed.text === 'string') {
          plaintext = parsed.text;
        }
      }
    } catch (_) {
      payload = null;
    }

    return {
      ok: true,
      verifiedId,
      cipher: cipherName,
      plaintext,
      payload
    };
  }

  // =========================================================================
  // 查询、统计、导出、清理与配置变更 API
  // =========================================================================
  function filterRecordsByRoom(roomId) {
    if (!roomId) return vault;
    const target = String(roomId);
    const targetHash = sha256HexSync(target).slice(0, 16);
    return vault.filter((r) => r.roomId === target || r.roomHash === target || r.roomHash === targetHash);
  }

  function listEncryptedEvents(roomId) {
    return filterRecordsByRoom(roomId).map(cloneRecord);
  }

  function getStats(roomId) {
    const totalCount = vault.length;
    const roomCount = roomId ? filterRecordsByRoom(roomId).length : totalCount;
    const enabledRelays = config.relays.filter((r) => r.enabled).length;
    const okRelays = config.relays.filter((r) => r.enabled && r.lastStatus === 'ok').length;
    return {
      totalCount,
      roomCount,
      mode: config.mode,
      eventKind: config.eventKind,
      cipherName: getActiveCipherName(),
      sigMode: getActiveSigMode(),
      enabledRelays,
      okRelays
    };
  }

  function exportSignedBundle(roomId) {
    const filtered = filterRecordsByRoom(roomId);
    const identity = getActiveIdentitySnapshot();
    const filterMeta = roomId
      ? { roomHash: sha256HexSync(String(roomId)).slice(0, 16) }
      : null;

    // 导出包仅含标准签名密文事件，绝不含任何 text / topic / roomId 明文
    return {
      schema: 'tianshen-nostr-e2ee-bundle/v1',
      version: 'v27',
      exportedAt: new Date().toISOString(),
      identity: {
        pubkey: identity.pubkey,
        npub: identity.npub,
        source: identity.source,
        sigMode: identity.sigMode
      },
      filter: filterMeta,
      count: filtered.length,
      events: filtered.map((rec) => cloneEvent(rec.event))
    };
  }

  function clearLocalVault() {
    const clearedCount = vault.length;
    vault = [];
    storageRemove(STORAGE_KEYS.VAULT);
    notifySubscribers('vault-cleared', { clearedCount });
    return { ok: true, clearedCount };
  }

  function setMode(mode) {
    if (!ALLOWED_MODES.includes(mode)) {
      throw new Error(`Invalid mode "${mode}". Allowed: ${ALLOWED_MODES.join(', ')}`);
    }
    config.mode = mode;
    persistConfig();
    notifySubscribers('mode-changed', { mode });
    return getConfigSnapshot();
  }

  function setEventKind(kind) {
    const kindNum = Number(kind);
    if (!ALLOWED_KINDS.includes(kindNum)) {
      throw new Error(`Invalid event kind "${kind}". Allowed: ${ALLOWED_KINDS.join(', ')}`);
    }
    config.eventKind = kindNum;
    persistConfig();
    notifySubscribers('kind-changed', { eventKind: kindNum });
    return getConfigSnapshot();
  }

  function addRelay(url) {
    const normalized = normalizeRelayUrl(url);
    if (!normalized) {
      return { ok: false, reason: 'INVALID_RELAY_URL', message: '中继地址必须以 wss:// 或 ws:// 开头' };
    }
    const existing = config.relays.find((r) => r.url === normalized);
    if (existing) {
      existing.enabled = true;
      persistConfig();
      notifySubscribers('relays-changed', { action: 'enable', url: normalized });
      return { ok: true, added: false, relay: { ...existing }, relays: config.relays.map((r) => ({ ...r })) };
    }
    const relayObj = {
      url: normalized,
      enabled: true,
      lastStatus: 'idle',
      lastMessage: '',
      lastUpdatedAt: null
    };
    config.relays.push(relayObj);
    persistConfig();
    notifySubscribers('relays-changed', { action: 'add', url: normalized });
    return { ok: true, added: true, relay: { ...relayObj }, relays: config.relays.map((r) => ({ ...r })) };
  }

  function removeRelay(url) {
    const normalized = normalizeRelayUrl(url) || String(url || '').trim();
    const before = config.relays.length;
    config.relays = config.relays.filter((r) => r.url !== normalized);
    const removed = config.relays.length !== before;
    if (removed) {
      persistConfig();
      notifySubscribers('relays-changed', { action: 'remove', url: normalized });
    }
    return { ok: removed, url: normalized, relays: config.relays.map((r) => ({ ...r })) };
  }

  function toggleRelay(url, forceEnabled) {
    const normalized = normalizeRelayUrl(url) || String(url || '').trim();
    const target = config.relays.find((r) => r.url === normalized);
    if (!target) {
      return { ok: false, reason: 'RELAY_NOT_FOUND', url: normalized, relays: config.relays.map((r) => ({ ...r })) };
    }
    target.enabled = typeof forceEnabled === 'boolean' ? forceEnabled : !target.enabled;
    persistConfig();
    notifySubscribers('relays-changed', { action: 'toggle', url: normalized, enabled: target.enabled });
    return { ok: true, relay: { ...target }, relays: config.relays.map((r) => ({ ...r })) };
  }

  function configure(options) {
    const opts = options && typeof options === 'object' ? options : {};
    if (opts.mode !== undefined && ALLOWED_MODES.includes(opts.mode)) {
      config.mode = opts.mode;
    }
    if (opts.eventKind !== undefined && ALLOWED_KINDS.includes(Number(opts.eventKind))) {
      config.eventKind = Number(opts.eventKind);
    }
    if (typeof opts.relayTimeoutMs === 'number' && opts.relayTimeoutMs >= 500 && opts.relayTimeoutMs <= 30000) {
      config.relayTimeoutMs = Math.floor(opts.relayTimeoutMs);
    }
    if (typeof opts.maxVaultSize === 'number' && opts.maxVaultSize >= 10 && opts.maxVaultSize <= 5000) {
      config.maxVaultSize = Math.floor(opts.maxVaultSize);
    }
    if (Array.isArray(opts.relays)) {
      const seen = new Set();
      const nextRelays = [];
      for (let i = 0; i < opts.relays.length; i++) {
        const item = opts.relays[i];
        const rawUrl = typeof item === 'string' ? item : item && item.url;
        const url = normalizeRelayUrl(rawUrl);
        if (!url || seen.has(url)) continue;
        seen.add(url);
        nextRelays.push({
          url,
          enabled: typeof item === 'object' && item !== null ? item.enabled !== false : true,
          lastStatus: (item && typeof item.lastStatus === 'string') ? item.lastStatus : 'idle',
          lastMessage: (item && typeof item.lastMessage === 'string') ? item.lastMessage : '',
          lastUpdatedAt: (item && typeof item.lastUpdatedAt === 'number') ? item.lastUpdatedAt : null
        });
      }
      config.relays = nextRelays;
    }
    persistConfig();
    notifySubscribers('configured', null);
    return getConfigSnapshot();
  }

  function setCipherAdapter(adapter) {
    if (adapter === null || adapter === undefined) {
      customCipherAdapter = null;
      notifySubscribers('cipher-adapter-changed', { name: DEFAULT_CIPHER_NAME });
      return { ok: true, cipherName: DEFAULT_CIPHER_NAME };
    }
    if (
      typeof adapter !== 'object' ||
      typeof adapter.encrypt !== 'function' ||
      typeof adapter.decrypt !== 'function'
    ) {
      throw new Error('Cipher adapter must provide encrypt(plaintext, ctx) and decrypt(ciphertext, ctx) functions');
    }
    customCipherAdapter = {
      name: typeof adapter.name === 'string' && adapter.name.trim() ? adapter.name.trim() : 'custom-cipher',
      encrypt: adapter.encrypt,
      decrypt: adapter.decrypt
    };
    notifySubscribers('cipher-adapter-changed', { name: customCipherAdapter.name });
    return { ok: true, cipherName: customCipherAdapter.name };
  }

  function setSignerAdapter(adapter) {
    if (adapter === null || adapter === undefined) {
      customSignerAdapter = null;
      notifySubscribers('signer-adapter-changed', { sigMode: getActiveSigMode() });
      return { ok: true, sigMode: getActiveSigMode() };
    }
    if (typeof adapter !== 'object' || typeof adapter.signEvent !== 'function') {
      throw new Error('Signer adapter must provide a signEvent(event) function');
    }
    customSignerAdapter = {
      name: typeof adapter.name === 'string' && adapter.name.trim() ? adapter.name.trim() : 'custom-signer',
      getPublicKey: typeof adapter.getPublicKey === 'function' ? adapter.getPublicKey : null,
      signEvent: adapter.signEvent
    };
    notifySubscribers('signer-adapter-changed', { sigMode: customSignerAdapter.name });
    return { ok: true, sigMode: customSignerAdapter.name };
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') {
      return function noop() {};
    }
    listeners.add(listener);
    return function unsubscribe() {
      listeners.delete(listener);
    };
  }

  function getIntegrationSnippet() {
    return [
      "import { finalizeEvent, getPublicKey } from 'nostr-tools/pure';",
      "import * as nip44 from 'nostr-tools/nip44';",
      '',
      'const sk = /* 32-byte Uint8Array secret key */;',
      'window.TianshenNostrChat.setSignerAdapter({',
      "  name: 'nostr-tools-schnorr', getPublicKey: () => getPublicKey(sk), signEvent: (ev) => finalizeEvent(ev, sk)",
      '});',
      'window.TianshenNostrChat.setCipherAdapter({',
      "  name: 'nip44-v2',",
      '  encrypt: (pt, { peerPubkey }) => nip44.v2.encrypt(pt, nip44.v2.utils.getConversationKey(sk, peerPubkey)),',
      '  decrypt: (ct, { peerPubkey }) => nip44.v2.decrypt(ct, nip44.v2.utils.getConversationKey(sk, peerPubkey))',
      '});'
    ].join('\n');
  }

  // =========================================================================
  // 冻结对外门面（完全隔离内部密钥与闭包状态）
  // =========================================================================
  const api = Object.freeze({
    configure,
    setCipherAdapter,
    setSignerAdapter,
    getConfig: getConfigSnapshot,
    getIdentity: getActiveIdentitySnapshot,
    connectNip07,
    disconnectNip07,
    rotateLocalIdentity,
    setMode,
    setEventKind,
    addRelay,
    removeRelay,
    toggleRelay,
    saveEncryptedMessage,
    decryptEvent,
    listEncryptedEvents,
    getStats,
    flushPendingToRelays,
    exportSignedBundle,
    clearLocalVault,
    subscribe,
    getIntegrationSnippet
  });

  if (typeof window !== 'undefined' && window) {
    window.TianshenNostrChat = api;
  } else if (globalScope && typeof globalScope === 'object') {
    globalScope.TianshenNostrChat = api;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));

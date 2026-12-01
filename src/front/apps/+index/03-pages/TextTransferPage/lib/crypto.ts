const ivLength = 12;
const iterations = 600_000;
const salt = new TextEncoder().encode('jesmyl-text-transfer');
const derivedKeys = new Map<string, Promise<CryptoKey>>();

export const indexTextTransferEncryptionOverhead = ivLength + 16;

export const indexTextTransferDeriveKey = (passphrase: string) => {
  const cached = derivedKeys.get(passphrase);
  if (cached != null) return cached;

  const material = crypto.subtle
    .importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey'])
    .then(key =>
      crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
        key,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt'],
      ),
    );

  derivedKeys.set(passphrase, material);

  return material;
};

const encryptBytes = async (bytes: Uint8Array, key: CryptoKey) => {
  const iv = crypto.getRandomValues(new Uint8Array(ivLength));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes));
  const envelope = new Uint8Array(ivLength + ciphertext.length);

  envelope.set(iv, 0);
  envelope.set(ciphertext, ivLength);

  return envelope;
};

const takeBase64 = (bytes: Uint8Array) => {
  let binary = '';
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }

  return btoa(binary);
};

export const indexTextTransferBase64ToBytes = (base64: string) =>
  Uint8Array.from(atob(base64), char => char.charCodeAt(0));

export const indexTextTransferDecryptBytes = async (envelopeBase64: string, key: CryptoKey) => {
  try {
    const envelope = indexTextTransferBase64ToBytes(envelopeBase64);
    const iv = envelope.subarray(0, ivLength);
    if (iv.byteLength !== ivLength) throw 'crypto envelope rejected';

    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, envelope.subarray(ivLength)));
  } catch {
    throw 'key mismatch';
  }
};

export const indexTextTransferEncryptBytes = async (bytes: Uint8Array, key: CryptoKey) =>
  takeBase64(await encryptBytes(bytes, key));

export const indexTextTransferEncryptText = async (text: string, key: CryptoKey) =>
  takeBase64(await encryptBytes(new TextEncoder().encode(text), key));

export const indexTextTransferDecryptText = async (envelopeBase64: string, key: CryptoKey) =>
  new TextDecoder().decode(await indexTextTransferDecryptBytes(envelopeBase64, key));

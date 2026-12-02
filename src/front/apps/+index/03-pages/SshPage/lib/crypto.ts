const ivLength = 12;
const vaultSaltLength = 16;
const iterations = 600_000;

export const indexSshMakeVaultSalt = () => crypto.getRandomValues(new Uint8Array(vaultSaltLength));

export const indexSshDeriveKeyFromPassword = async (password: string, vaultSalt: Uint8Array) => {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveKey',
  ]);

  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: vaultSalt, iterations, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
};

export const indexSshEncryptConnection = async (value: unknown, key: CryptoKey) => {
  const iv = crypto.getRandomValues(new Uint8Array(ivLength));
  const data = new TextEncoder().encode(JSON.stringify(value));
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
  const envelope = new Uint8Array(ivLength + ciphertext.byteLength);

  envelope.set(iv, 0);
  envelope.set(new Uint8Array(ciphertext), ivLength);

  return envelope;
};

export const indexSshDecryptConnection = async <T>(envelope: Uint8Array, key: CryptoKey): Promise<T> => {
  try {
    const iv = envelope.subarray(0, ivLength);
    if (iv.byteLength !== ivLength) throw 'crypto envelope rejected';

    const ciphertext = envelope.subarray(ivLength);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);

    return JSON.parse(new TextDecoder().decode(plain)) as T;
  } catch {
    throw 'crypto password rejected';
  }
};

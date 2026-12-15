import type * as CryptoNS from 'expo-crypto';
import type * as LocalAuthNS from 'expo-local-authentication';
import { Platform } from 'react-native';

import { profileRepository } from '@/repositories/profile.repository';
import { updateProfileAction } from '@/store/profile.store';

function getCryptoModule(): typeof CryptoNS | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-crypto') as typeof CryptoNS;
  } catch {
    return null;
  }
}

function getLocalAuthModule(): typeof LocalAuthNS | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-local-authentication') as typeof LocalAuthNS;
  } catch {
    return null;
  }
}

export interface BiometricCapability {
  isSupported: boolean;
  isEnrolled: boolean;
  label: string;
}

export interface BiometricAuthResult {
  success: boolean;
  error?: string;
}

/**
 * Pure TypeScript SHA-256 fallback used when Web Crypto subtle is unavailable
 * (e.g., plain HTTP LAN testing on web browsers).
 */
function sha256Fallback(message: string): string {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  const utf8Bytes: number[] = [];
  for (let i = 0; i < message.length; i += 1) {
    let code = message.charCodeAt(i);
    if (code < 0x80) {
      utf8Bytes.push(code);
    } else if (code < 0x800) {
      utf8Bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code < 0xd800 || code >= 0xe000) {
      utf8Bytes.push(
        0xe0 | (code >> 12),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f)
      );
    } else {
      i += 1;
      code = 0x10000 + (((code & 0x3ff) << 10) | (message.charCodeAt(i) & 0x3ff));
      utf8Bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f)
      );
    }
  }

  const bitLen = utf8Bytes.length * 8;
  utf8Bytes.push(0x80);
  while ((utf8Bytes.length + 8) % 64 !== 0) {
    utf8Bytes.push(0);
  }
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  utf8Bytes.push(
    (hi >>> 24) & 0xff,
    (hi >>> 16) & 0xff,
    (hi >>> 8) & 0xff,
    hi & 0xff,
    (lo >>> 24) & 0xff,
    (lo >>> 16) & 0xff,
    (lo >>> 8) & 0xff,
    lo & 0xff
  );

  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const W = new Array<number>(64);

  for (let offset = 0; offset < utf8Bytes.length; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      const idx = offset + i * 4;
      W[i] =
        (utf8Bytes[idx] << 24) |
        (utf8Bytes[idx + 1] << 16) |
        (utf8Bytes[idx + 2] << 8) |
        utf8Bytes[idx + 3];
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(7, W[i - 15]) ^ rotr(18, W[i - 15]) ^ (W[i - 15] >>> 3);
      const s1 = rotr(17, W[i - 2]) ^ rotr(19, W[i - 2]) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + W[i]) | 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) | 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) | 0;
    }

    H[0] = (H[0] + a) | 0;
    H[1] = (H[1] + b) | 0;
    H[2] = (H[2] + c) | 0;
    H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0;
    H[5] = (H[5] + f) | 0;
    H[6] = (H[6] + g) | 0;
    H[7] = (H[7] + h) | 0;
  }

  return H.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

async function digestSha256(value: string): Promise<string> {
  try {
    const Crypto = getCryptoModule();
    if (Crypto) {
      return await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        value
      );
    }
  } catch {
    // Fall back to pure-JS SHA-256 when native/WebCrypto hashing is unavailable.
  }
  return sha256Fallback(value);
}

async function generateSalt(): Promise<string> {
  try {
    const Crypto = getCryptoModule();
    if (Crypto) {
      const bytes = await Crypto.getRandomBytesAsync(16);
      return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fallback salt below
  }
  return `${Date.now().toString(16)}_${Math.random().toString(16).slice(2)}`;
}

export function normalizeSecurityAnswer(answer: string): string {
  return answer.trim().toLowerCase().replace(/\s+/g, ' ');
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export const securityService = {
  async hashSecret(secret: string): Promise<string> {
    const salt = await generateSalt();
    const digest = await digestSha256(`${salt}:${secret}`);
    return `${salt}:${digest}`;
  },

  async verifySecret(secret: string, storedHash: string | null): Promise<boolean> {
    if (!storedHash) {
      return false;
    }
    const separatorIdx = storedHash.indexOf(':');
    if (separatorIdx <= 0) {
      return false;
    }
    const salt = storedHash.slice(0, separatorIdx);
    const expectedDigest = storedHash.slice(separatorIdx + 1);
    const actualDigest = await digestSha256(`${salt}:${secret}`);
    return constantTimeEqual(actualDigest, expectedDigest);
  },

  async getBiometricCapability(): Promise<BiometricCapability> {
    if (Platform.OS === 'web') {
      return {
        isSupported: false,
        isEnrolled: false,
        label: 'Fingerprint',
      };
    }

    try {
      const LocalAuthentication = getLocalAuthModule();
      if (!LocalAuthentication) {
        return {
          isSupported: false,
          isEnrolled: false,
          label: 'Fingerprint',
        };
      }

      const [hasHardware, isEnrolled, types] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
        LocalAuthentication.supportedAuthenticationTypesAsync(),
      ]);

      const hasFace = types.includes(
        LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION
      );
      const hasFingerprint = types.includes(
        LocalAuthentication.AuthenticationType.FINGERPRINT
      );

      let label = 'Biometrics';
      if (hasFingerprint) {
        label = 'Fingerprint';
      } else if (hasFace) {
        label = Platform.OS === 'ios' ? 'Face ID' : 'Face Unlock';
      }

      return {
        isSupported: hasHardware,
        isEnrolled,
        label,
      };
    } catch {
      return {
        isSupported: false,
        isEnrolled: false,
        label: 'Fingerprint',
      };
    }
  },

  async authenticateWithBiometrics(
    promptMessage = 'Unlock KudiLens with your fingerprint'
  ): Promise<BiometricAuthResult> {
    if (Platform.OS === 'web') {
      return {
        success: false,
        error:
          'Fingerprint unlock is available on iOS and Android devices. Please enter your password.',
      };
    }

    try {
      const LocalAuthentication = getLocalAuthModule();
      if (!LocalAuthentication) {
        return {
          success: false,
          error:
            'Biometric native module is not available in this build. Please use your password.',
        };
      }

      const capability = await this.getBiometricCapability();
      if (!capability.isSupported) {
        return {
          success: false,
          error:
            'This device does not support biometric hardware. Use your password instead.',
        };
      }
      if (!capability.isEnrolled) {
        return {
          success: false,
          error: `No ${capability.label.toLowerCase()} is enrolled in your phone settings yet. Use your password instead.`,
        };
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
        cancelLabel: 'Use Password',
        fallbackLabel: 'Use Password',
        disableDeviceFallback: false,
      });

      if (result.success) {
        return { success: true };
      }

      if (result.error === 'user_cancel' || result.error === 'system_cancel') {
        return {
          success: false,
          error: 'Fingerprint cancelled. Enter your password to continue.',
        };
      }

      if (result.error === 'lockout') {
        return {
          success: false,
          error:
            'Too many biometric attempts. Please unlock using your KudiLens password.',
        };
      }

      return {
        success: false,
        error: 'Fingerprint could not be verified. Use your password below.',
      };
    } catch {
      return {
        success: false,
        error: 'Biometric prompt failed. Please unlock with your password.',
      };
    }
  },

  async verifyPassword(password: string): Promise<boolean> {
    const credentials = await profileRepository.getSecurityCredentials();
    if (!credentials?.passwordHash) {
      return false;
    }
    return this.verifySecret(password, credentials.passwordHash);
  },

  async verifySecurityAnswer(answer: string): Promise<boolean> {
    const credentials = await profileRepository.getSecurityCredentials();
    if (!credentials?.securityAnswerHash) {
      return false;
    }
    return this.verifySecret(
      normalizeSecurityAnswer(answer),
      credentials.securityAnswerHash
    );
  },

  async setupSecurityCredentials(params: {
    password: string;
    securityQuestion: string;
    securityAnswer: string;
  }): Promise<void> {
    const [passwordHash, securityAnswerHash] = await Promise.all([
      this.hashSecret(params.password),
      this.hashSecret(normalizeSecurityAnswer(params.securityAnswer)),
    ]);

    await updateProfileAction({
      passwordHash,
      securityQuestion: params.securityQuestion.trim(),
      securityAnswerHash,
    });
  },

  async resetPasswordWithAnswer(params: {
    securityAnswer: string;
    newPassword: string;
  }): Promise<boolean> {
    const validAnswer = await this.verifySecurityAnswer(params.securityAnswer);
    if (!validAnswer) {
      return false;
    }
    const passwordHash = await this.hashSecret(params.newPassword);
    await updateProfileAction({ passwordHash });
    return true;
  },

  async changePassword(params: {
    currentPassword: string;
    newPassword: string;
  }): Promise<boolean> {
    const validCurrent = await this.verifyPassword(params.currentPassword);
    if (!validCurrent) {
      return false;
    }
    const passwordHash = await this.hashSecret(params.newPassword);
    await updateProfileAction({ passwordHash });
    return true;
  },
};

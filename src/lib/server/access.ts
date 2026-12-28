import { createLocalJWKSet, jwtVerify } from 'jose';

export interface AccessConfig {
  ACCESS_ISSUER?: string;
  ACCESS_AUDIENCE?: string;
  ACCESS_OWNER_SUB?: string;
  ACCESS_JWKS?: string;
  APP_ORIGIN?: string;
}

export async function verifyOwner(request: Request, config: AccessConfig) {
  const {
    ACCESS_ISSUER: issuer,
    ACCESS_AUDIENCE: audience,
    ACCESS_OWNER_SUB: owner,
    ACCESS_JWKS: keys
  } = config;
  const token = request.headers.get('cf-access-jwt-assertion');
  if (!token || token.length > 8192 || !issuer || !audience || !owner || !keys) return null;

  try {
    const { payload, protectedHeader } = await jwtVerify(token, createLocalJWKSet(JSON.parse(keys)), {
      algorithms: ['RS256'],
      issuer,
      audience,
      requiredClaims: ['sub', 'iat', 'nbf', 'exp']
    });

    if (!protectedHeader.kid || payload.type !== 'app' || payload.sub !== owner ||
        typeof payload.email !== 'string' || !payload.email) return null;

    const { iat, nbf, exp } = payload;
    if (typeof iat !== 'number' || typeof nbf !== 'number' || typeof exp !== 'number' ||
        ![iat, nbf, exp].every(Number.isSafeInteger) ||
        iat > Math.floor(Date.now() / 1000) || iat >= exp || nbf >= exp) return null;

    return 'owner' as const;
  } catch {
    return null;
  }
}

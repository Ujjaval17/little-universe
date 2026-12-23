export type ServiceCredential = {
  apikey: string
  authorization?: string
}

type ServiceEnv = {
  secretKeys?: string
  legacyKey?: string
}

export function resolveServiceCredential(env: ServiceEnv): ServiceCredential | null {
  const legacy = normalize(env.legacyKey)
  if (legacy) {
    return {
      apikey: legacy,
      authorization: `Bearer ${legacy}`,
    }
  }

  const secret = readDefaultSecret(env.secretKeys)
  if (!secret) {
    return null
  }

  return { apikey: secret }
}

function readDefaultSecret(raw: string | undefined): string | null {
  const trimmed = normalize(raw)
  if (!trimmed) {
    return null
  }

  try {
    const parsed: unknown = JSON.parse(trimmed)
    if (!isRecord(parsed) || typeof parsed.default !== 'string') {
      return null
    }
    return normalize(parsed.default) ?? null
  } catch {
    return null
  }
}

function normalize(value: string | undefined): string | undefined {
  if (typeof value !== 'string') {
    return undefined
  }
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

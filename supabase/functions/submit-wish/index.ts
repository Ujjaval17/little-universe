import { resolveServiceCredential } from './serviceCredential.ts'

const RATE_KEY_PEPPER = 'little-universe-wish'

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return json({ error: 'method_not_allowed' }, 405)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const credential = resolveServiceCredential({
    legacyKey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    secretKeys: Deno.env.get('SUPABASE_SECRET_KEYS'),
  })
  if (!supabaseUrl || !credential) {
    return json({ error: 'unavailable' }, 503)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json({ error: 'invalid_message' }, 400)
  }

  const record = isRecord(body) ? body : {}
  const website = typeof record.website === 'string' ? record.website.trim() : ''
  if (website.length > 0) {
    return json({ ok: true }, 200)
  }

  const senderName = typeof record.senderName === 'string' ? record.senderName : ''
  const message = typeof record.message === 'string' ? record.message : ''
  const rateKey = await rateKeyFor(request)

  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/submit_wish`, {
    method: 'POST',
    headers: {
      apikey: credential.apikey,
      'Content-Type': 'application/json',
      'User-Agent': 'little-universe-submit-wish',
      ...(credential.authorization ? { Authorization: credential.authorization } : {}),
    },
    body: JSON.stringify({
      p_sender_name: senderName,
      p_message: message,
      p_rate_key: rateKey,
    }),
  })

  if (response.ok) {
    return json({ ok: true }, 200)
  }

  const failure = await response.json().catch(() => null)
  const messageText = isRecord(failure) && typeof failure.message === 'string' ? failure.message : ''
  if (messageText === 'invalid_name' || messageText === 'invalid_message') {
    return json({ error: messageText }, 400)
  }
  if (messageText === 'rate_limited') {
    return json({ error: 'rate_limited' }, 429)
  }
  return json({ error: 'failed' }, 500)
})

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

async function rateKeyFor(request: Request): Promise<string> {
  const forwarded = request.headers.get('x-forwarded-for') ?? ''
  const address = forwarded.split(',')[0]?.trim() || 'unknown'
  const bytes = new TextEncoder().encode(`${RATE_KEY_PEPPER}:${address}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

import { describe, expect, it } from 'vitest'
import { verifyTurnstile } from './turnstile.js'

// Cloudflare's test keys
// https://developers.cloudflare.com/turnstile/troubleshooting/testing/
const alwaysPassSecret = '1x0000000000000000000000000000000AA'
const alwaysFailSecret = '2x0000000000000000000000000000000AA'
const dummyToken = 'XXXX.DUMMY.TOKEN.XXXX'

describe('verifyTurnstile', () => {
  it('accepts a token Cloudflare passes', async () => {
    const isHuman = await verifyTurnstile({
      token: dummyToken,
      secretKey: alwaysPassSecret,
    })
    expect(isHuman).toBe(true)
  })

  it('rejects a token Cloudflare fails', async () => {
    const isHuman = await verifyTurnstile({
      token: dummyToken,
      secretKey: alwaysFailSecret,
    })
    expect(isHuman).toBe(false)
  })

  it('rejects a missing token', async () => {
    const isHuman = await verifyTurnstile({
      token: undefined,
      secretKey: alwaysPassSecret,
    })
    expect(isHuman).toBe(false)
  })
})

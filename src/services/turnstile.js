import zlFetch from 'zl-fetch'

/**
 * verifyTurnstile
 * Checks a Turnstile token with Cloudflare before trusting a submit.
 *
 * @param {object} opts
 * @param {string} opts.token The form's `cf-turnstile-response`
 * @param {string} opts.secretKey Widget's secret key
 * @returns {Promise<boolean>} Whether Cloudflare accepted the token
 * @throws When Cloudflare can't be reached
 * @see https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 */
export async function verifyTurnstile({ token, secretKey }) {
  const response = await zlFetch.post(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    { body: { secret: secretKey, response: token } },
  )
  return response.body.success
}

import { lists, sendy } from '../../services/sendy.js'
import { ph } from '../../services/tracking/ph/node.js'
import { verifyTurnstile } from '../../services/turnstile.js'
import { parseData } from '../../services/utils.js'
export const prerender = false

export async function POST(context) {
  const data = await parseData(context)
  const { phone, name, email, list, redirect } = data
  const turnstileToken = data['cf-turnstile-response']

  // Only redirects within the site
  const isLocalRedirect =
    redirect?.startsWith('/') && !redirect.startsWith('//')
  const redirectURL = isLocalRedirect ? redirect : '/newsletter/confirm/'

  // Fakes success for spammers
  if (phone || !turnstileToken) return context.redirect(redirectURL, 303)

  // Fails closed when Cloudflare can't be reached
  let isHuman
  try {
    isHuman = await verifyTurnstile({
      token: turnstileToken,
      secretKey: import.meta.env.TURNSTILE_SECRET_KEY,
    })
  } catch (error) {
    console.error('Turnstile siteverify failed', error)
    return new Response(
      "Sorry, I couldn't subscribe you right now. Please try again in a few minutes.",
      { status: 503 },
    )
  }
  if (!isHuman) return context.redirect(redirectURL, 303)

  const response = await sendy.subscribe({
    context,
    email,
    name,
    listId: lists[list] || lists.main,
  })

  if (!response) {
    return new Response(
      "Sorry, I couldn't subscribe you. Please go back and try again.",
      { status: 400 },
    )
  }

  ph.capture('newsletter_signup', {
    email,
    context,
    properties: { list, $set: { name } },
  })

  return context.redirect(redirectURL, 303)
}

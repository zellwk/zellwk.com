import { sha256Hash } from '@splendidlabz/utils/node'
import { lists, sendy } from './sendy.js'
import { fb } from './tracking/fb/node.js'

/**
 * trackConfirmedLead
 * Sends Meta a Lead when a subscribed page opens for a confirmed subscriber.
 *
 * @param {import('astro').AstroGlobal} context The subscribed page's `Astro`
 * @returns {Promise<void>}
 */
export async function trackConfirmedLead(context) {
  const email = context.url.searchParams.get('email')
  const listId = context.url.searchParams.get('listid')
  if (!email || !listId) return

  // Sends Lead only once Sendy shows the subscription confirmed
  try {
    const status = await sendy.subscriberStatus({ email, listId })
    if (status !== 'Subscribed') return

    // The URL drops its query, which holds the email.
    const { error } = await fb.track('Lead', {
      context,
      email,
      event_id: buildLeadEventId({ email, listId }),
      content_name: getListName(listId),
      event_source_url: new URL(context.url.pathname, context.site).href,
    })
    if (error) console.error('Meta CAPI Lead failed', error)
  } catch (error) {
    console.error('Confirmed Lead failed', error)
  }
}

/**
 * buildLeadEventId
 * Gives one subscription one Lead id, so Meta drops repeats.
 *
 * @param {object} opts
 * @param {string} opts.email Subscriber's email
 * @param {string} opts.listId Sendy's encrypted list id
 * @returns {string}
 * @see https://developers.facebook.com/docs/marketing-api/conversions-api/deduplicate-pixel-and-server-events/
 */
export function buildLeadEventId({ email, listId }) {
  return 'lead-' + sha256Hash(`${email}:${listId}`)
}

/**
 * getListName
 * Names a Sendy list by its key in `lists`, or by its id.
 *
 * @param {string} listId Sendy's encrypted list id
 * @returns {string}
 */
function getListName(listId) {
  return Object.keys(lists).find(name => lists[name] === listId) || listId
}

<script>
  import { Form, HiddenInput, TextInput } from '@splendidlabz/svelte'
  import { onMount } from 'svelte'
  import zlFetch from 'zl-fetch'

  /**
   * @typedef {object} Props
   * @property {string} [class] Classes added to the form
   * @property {string} [list] Sendy list key
   * @property {string} [redirect] Page after subscribing
   * @property {string} [buttonText] Submit button label
   * @property {string} [buttonClass] Submit button classes
   */

  /** @type {Props} */
  let {
    class: klass = '',
    list = 'main',
    redirect = '/newsletter/confirm/',
    buttonText = 'Subscribe',
    buttonClass = 'button !pigment-red-filled',
  } = $props()

  let status = $state('info')
  let statusText = $state('')
  let isSubmitting = $state(false)
  let isMounted = $state(false)

  // Enables Subscribe once a submit can fetch its token
  onMount(() => (isMounted = true))

  /**
   * subscribe
   * Signs the person up, then sends them to the next page.
   *
   * @param {Record<string, string>} data Form fields
   */
  async function subscribe(data) {
    isSubmitting = true
    status = 'info'
    statusText = 'Subscribing you…'

    try {
      // Fetches a token that proves a browser sent this
      const tokenResponse = await zlFetch('/api/form-token/')

      // Sends the sign-up with its token
      const response = await zlFetch.post('/api/sendy/', {
        body: { ...data, token: tokenResponse.body.token },
      })
      window.location.href = response.body.redirect
    } catch (error) {
      // Shows the server's reason, or a notice when it never answered
      status = 'error'
      statusText =
        error.body?.message ||
        "Couldn't reach the server. Check your connection, then try again."
      isSubmitting = false
    }
  }
</script>

<Form
  class="vertical newsletter-form {klass}"
  action="/api/sendy/"
  honeypotDuration={1000}
  honeypotName="phone"
  onsubmit={subscribe}
  {status}
  {statusText}
>
  <HiddenInput name="list" value={list} />
  <HiddenInput name="redirect" value={redirect} />
  <div class="grid-simple bp8:[--cols:2]">
    <TextInput name="name" autocomplete="name" label="First Name" required />
    <TextInput
      name="email"
      autocomplete="email"
      label="Email"
      required
      type="email"
    />
  </div>
  <button
    class={buttonClass}
    disabled={!isMounted || isSubmitting}
    type="submit">{buttonText}</button
  >
</Form>

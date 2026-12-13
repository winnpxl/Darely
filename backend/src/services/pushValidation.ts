import { ValidationError } from '../middleware/errorHandler.js'

export function validatePushEndpoint(endpoint: unknown): asserts endpoint is string {
  if (typeof endpoint !== 'string' || endpoint.length > 4096) throw new ValidationError('Invalid push endpoint')
  let url: URL
  try { url = new URL(endpoint) } catch { throw new ValidationError('Invalid push endpoint') }
  const allowed = ['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'web.push.apple.com']
  if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash || !allowed.includes(url.hostname)) {
    throw new ValidationError('Unsupported push provider')
  }
}

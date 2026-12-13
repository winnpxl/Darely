import { describe, it, expect } from 'vitest'
import { validatePushEndpoint } from './pushValidation.js'
describe('push endpoint restrictions', () => {
  it('allows supported HTTPS push providers', () => {
    expect(() => validatePushEndpoint('https://fcm.googleapis.com/fcm/send/example')).not.toThrow()
  })
  it('rejects private, untrusted, credentialed and non-HTTPS endpoints', () => {
    for (const url of ['https://127.0.0.1/push', 'https://example.com/push', 'http://fcm.googleapis.com/push', 'https://fcm.googleapis.com.evil.example/push', 'https://user@fcm.googleapis.com/push', 'https://fcm.googleapis.com:8443/push']) {
      expect(() => validatePushEndpoint(url)).toThrow()
    }
  })
})

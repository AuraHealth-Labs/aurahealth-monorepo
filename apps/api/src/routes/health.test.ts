import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { buildApp } from '../app.js'

const testEnv = {
  NODE_ENV: 'test' as const,
  PORT: 3001,
  HOST: '127.0.0.1',
  JWT_SECRET: 'test-secret-that-is-at-least-32-chars-long',
  STELLAR_NETWORK: 'testnet' as const,
  STELLAR_RPC_URL: 'https://soroban-testnet.stellar.org',
  CORS_ORIGIN: 'http://localhost:3000',
}

describe('Health route', () => {
  let app: Awaited<ReturnType<typeof buildApp>>

  beforeAll(async () => {
    app = await buildApp(testEnv)
    await app.ready()
  })

  afterAll(() => app.close())

  it('GET /health returns ok', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' })
    expect(res.statusCode).toBe(200)
    expect(res.json()).toMatchObject({ status: 'ok' })
  })
})

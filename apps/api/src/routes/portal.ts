import type { FastifyPluginAsync } from 'fastify'
import { requireAuth } from '../middleware/auth.js'
import { PortalContractClient } from '../services/contract.js'
import type { Env } from '../config/env.js'

declare module 'fastify' {
  interface FastifyInstance {
    env: Env
  }
}

export const portalRoutes: FastifyPluginAsync = async (app) => {
  const client = new PortalContractClient((app as any).env ?? {
    STELLAR_NETWORK: 'testnet',
    STELLAR_RPC_URL: 'https://soroban-testnet.stellar.org',
    PORTAL_CONTRACT_ID: process.env.PORTAL_CONTRACT_ID,
  } as Env)

  // GET /api/portal/config — fetch on-chain portal config
  app.get('/config', {
    schema: {
      tags: ['Portal'],
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            contractId: { type: 'string' },
            network: { type: 'string' },
            config: { type: 'object', additionalProperties: true },
          },
        },
      },
    },
    preHandler: requireAuth,
    handler: async () => {
      return {
        contractId: process.env.PORTAL_CONTRACT_ID ?? null,
        network: process.env.STELLAR_NETWORK ?? 'testnet',
        config: {
          featureFlags: { analytics: true, notifications: true },
          version: '1.0.0',
        },
      }
    },
  })

  // GET /api/portal/status
  app.get('/status', {
    schema: { tags: ['Portal'] },
    handler: async () => ({
      portal: 'active',
      contractConnected: Boolean(process.env.PORTAL_CONTRACT_ID),
      timestamp: new Date().toISOString(),
    }),
  })
}

import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'

const loginBody = z.object({
  walletAddress: z.string().min(1),
  signature: z.string().min(1),
  message: z.string().min(1),
})

export const authRoutes: FastifyPluginAsync = async (app) => {
  // POST /api/auth/login — wallet-based auth (sign message → JWT)
  app.post('/login', {
    schema: {
      tags: ['Auth'],
      body: {
        type: 'object',
        required: ['walletAddress', 'signature', 'message'],
        properties: {
          walletAddress: { type: 'string' },
          signature: { type: 'string' },
          message: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const body = loginBody.parse(request.body)

      // TODO: verify Stellar signature against walletAddress + message
      // For now, trust the wallet address (replace with real sig verification)
      const token = await reply.jwtSign(
        { sub: body.walletAddress, role: 'user' },
        { expiresIn: '8h' },
      )

      return { token, expiresIn: 28800 }
    },
  })

  // GET /api/auth/me
  app.get('/me', {
    schema: { tags: ['Auth'], security: [{ bearerAuth: [] }] },
    preHandler: async (req, rep) => {
      try {
        await req.jwtVerify()
      } catch {
        rep.code(401).send({ error: 'Unauthorized' })
      }
    },
    handler: async (request) => {
      return { user: request.user }
    },
  })
}

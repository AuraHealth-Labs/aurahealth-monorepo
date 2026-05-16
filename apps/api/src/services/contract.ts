import { Contract, Networks, SorobanRpc, TransactionBuilder, BASE_FEE } from '@stellar/stellar-sdk'
import type { Env } from '../config/env.js'

export class PortalContractClient {
  private server: SorobanRpc.Server
  private contractId: string
  private networkPassphrase: string

  constructor(env: Env) {
    this.server = new SorobanRpc.Server(env.STELLAR_RPC_URL)
    this.contractId = env.PORTAL_CONTRACT_ID ?? ''
    this.networkPassphrase =
      env.STELLAR_NETWORK === 'mainnet' ? Networks.PUBLIC : Networks.TESTNET
  }

  async getConfig(key: string): Promise<string | null> {
    if (!this.contractId) return null
    try {
      const contract = new Contract(this.contractId)
      // Read-only simulation — no signing needed
      const account = await this.server.getAccount('GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN')
      const tx = new TransactionBuilder(account, {
        fee: BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      })
        .addOperation(contract.call('get_config', ...[]))
        .setTimeout(30)
        .build()

      const result = await this.server.simulateTransaction(tx)
      if (SorobanRpc.Api.isSimulationSuccess(result) && result.result) {
        return result.result.retval.toString()
      }
      return null
    } catch {
      return null
    }
  }
}

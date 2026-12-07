import { randomBytes } from 'node:crypto'
import type { TokenGenerator } from './token-generator'

export class CryptoTokenGenerator implements TokenGenerator {
  async generate(): Promise<string> {
    return randomBytes(32).toString('hex')
  }
}

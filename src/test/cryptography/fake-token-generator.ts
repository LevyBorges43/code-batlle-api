import type { TokenGenerator } from '../../services/cryptography/token-generator'

export class FakeTokenGenerator implements TokenGenerator {
  async generate(): Promise<string> {
    return 'fake-reset-token'
  }
}

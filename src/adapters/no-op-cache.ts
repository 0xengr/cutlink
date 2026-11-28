import type { Cache } from "../domain/link";

/** The v1 cache: always misses, so every lookup falls through to the store. */
export class NoOpCache implements Cache {
  async get(): Promise<string | null> {
    return null;
  }

  async set(): Promise<void> {}
}

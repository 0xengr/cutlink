import { DuplicateError } from "../domain/errors";
import type { IdMaker, Link, LinkStore, NewLink } from "../domain/link";

export class InMemoryIdMaker implements IdMaker {
  private next = 1;

  async nextId() {
    return this.next++;
  }
}

export class InMemoryLinkStore implements LinkStore {
  private readonly links: Link[] = [];

  async findByShortCode(shortCode: string) {
    return this.links.find((link) => link.shortCode === shortCode) ?? null;
  }

  async findByLongUrl(longUrl: string) {
    return this.links.find((link) => link.longUrl === longUrl) ?? null;
  }

  async insert(input: NewLink) {
    await Promise.resolve();

    if (
      this.links.some(
        (link) =>
          link.longUrl === input.longUrl || link.shortCode === input.shortCode,
      )
    ) {
      throw new DuplicateError();
    }

    const link: Link = {
      ...input,
      clickCount: 0,
      createdAt: new Date(0),
      expiresAt: null,
      deletedAt: null,
    };
    this.links.push(link);
    return link;
  }

  async incrementClickCount(shortCode: string) {
    const link = await this.findByShortCode(shortCode);
    if (link) link.clickCount++;
  }
}

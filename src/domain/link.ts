export interface Link {
  id: number;
  shortCode: string;
  longUrl: string;
  clickCount: number;
  createdAt: Date;
  expiresAt: Date | null;
  deletedAt: Date | null;
}

export interface NewLink {
  id: number;
  shortCode: string;
  longUrl: string;
}

export type LinkWithShortUrl = Link & { shortUrl: string };

export interface LinkStore {
  findByShortCode(shortCode: string): Promise<Link | null>;
  findByLongUrl(longUrl: string): Promise<Link | null>;
  insert(link: NewLink): Promise<Link>;
  /** Count a click and return the new count, or null if the link is gone. */
  incrementClickCount(shortCode: string): Promise<number | null>;
}

export interface IdMaker {
  nextId(): Promise<number>;
}

export interface Cache {
  get(shortCode: string): Promise<string | null>;
  set(shortCode: string, longUrl: string): Promise<void>;
}

import * as REGISTRY from "./registry";
import { bookCompId, type BookDef } from "./lib/book";

/** Every registered book (src/books/registry.ts), with its composition id. */
export const BOOKS: (BookDef & { id: string })[] = Object.values(REGISTRY as Record<string, BookDef>).map((b) => ({
  ...b,
  id: bookCompId(b.slug),
}));

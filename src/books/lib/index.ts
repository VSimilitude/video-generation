// The Little Big World picture-book kit (docs/books/BOOKS.md).
export * from "./frame";
export * from "./bubble";
export * from "./cast";
export * from "./props";
export * from "./page";
export * from "./cast/index";
export * from "./motion";
export * from "./scenery";
export * from "./book";
export * from "./smoke";
export * from "./shadow";
export * from "./ladybug";

/** One page of a book as book.json describes it (the hub reader's contract). */
export type BookJsonPage =
  | { file: string; kind: "cover" | "end"; text: string }
  | { file: string; kind: "page"; lines: { who: string; text: string }[]; text: string };

export type BookJson = {
  slug: string;
  title: string;
  series: string;
  width: number;
  height: number;
  paper: string;
  pages: BookJsonPage[];
};

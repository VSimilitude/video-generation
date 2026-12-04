// The picture books — ONE LINE PER BOOK, kept in alphabetical order:
//
//   export { BOOK as <camelSlug> } from "./<slug>/book";
//
// Each book's book.tsx exports `BOOK: BookDef` (makeBook() makes one).
// Root.tsx registers a `Book<PascalSlug>` composition for every line here,
// and `npm run book -- <slug>` renders it. Nothing else to edit.
export { BOOK as first } from "./first/book";
export { BOOK as goodNightBoom } from "./good-night-boom/book";
export { BOOK as hideAndSeek } from "./hide-and-seek/book";
export { BOOK as redSays } from "./red-says/book";
export { BOOK as rockHasAnItch } from "./rock-has-an-itch/book";
export { BOOK as sorryBubble } from "./sorry-bubble/book";
export { BOOK as theVolcanoHasTheHiccups } from "./the-volcano-has-the-hiccups/book";
export { BOOK as whereIsMyShadow } from "./where-is-my-shadow/book";
export { BOOK as whoTookMyPuddle } from "./who-took-my-puddle/book";
export { BOOK as youAreInMyWay } from "./you-are-in-my-way/book";

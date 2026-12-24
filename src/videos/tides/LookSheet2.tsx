import React from "react";
import { AbsoluteFill } from "remotion";
import { BookFontGate } from "../../books/lib/frame";
import { Grain } from "../../lib/cute/lawn";
import { lightOf, SKIES } from "../../lib/cute/stage";
import { BirdArt, DinoArt, HorseshoeArt, NipperArt, TreeArt } from "./cast";

// Second look: Nipper as Mike put him together (B's body, A's eyes, bigger claws), and the horseshoe crab redrawn.
const L = lightOf(SKIES.day);
export const TidesLooks2: React.FC = () => (
  <BookFontGate><AbsoluteFill style={{ background: "#f6dfb4" }}><svg viewBox="0 0 1920 1080" width={1920} height={1080}>
    <g fill="#a9784e" opacity={0.3}><ellipse cx={430} cy={486} rx={250} ry={22} /><ellipse cx={1330} cy={492} rx={380} ry={26} /><ellipse cx={240} cy={968} rx={150} ry={14} /><ellipse cx={650} cy={968} rx={150} ry={14} /></g>
    <g transform="translate(430 330) scale(1.65)"><NipperArt id="a" light={L} look="nipper" arms={0.9} mood={{ open: 0.6, look: [0.2, -0.1] }} /></g>
    <g transform="translate(1370 366) scale(1.75)"><HorseshoeArt id="h" light={L} t={0.4} mood={{ look: [0.3, 0] }} /></g>
    <g transform="translate(240 876) scale(1)"><NipperArt id="b" light={L} look="nipper" ball droop={1} mood={{ smile: -0.25, look: [0, 0.5], brow: 0 }} /></g>
    <g transform="translate(650 876) scale(1)"><NipperArt id="c" light={L} look="nipper" arms={0.2} snap={1} mood={{ open: 0.8, frown: true, brow: -0.9, look: [0.6, 0] }} /></g>
    <g transform="translate(1090 876)"><TreeArt id="t" light={L} t={0.3} mood={{ open: 0.5 }} /></g>
    <g transform="translate(1420 876)"><DinoArt id="d" light={L} t={0.3} mood={{ open: 0.6 }} /></g>
    <g transform="translate(1720 876)"><BirdArt id="e" light={L} t={0.3} /></g>
    <Grain />
  </svg></AbsoluteFill></BookFontGate>
);

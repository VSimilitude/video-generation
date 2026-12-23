import React from "react";
import { AbsoluteFill } from "remotion";
import { BookFontGate } from "../../books/lib/frame";
import { CuteFace, type Mood } from "../../lib/cute/cast";
import { Grain } from "../../lib/cute/lawn";
import { FONT, lightOf, rnd } from "../../lib/cute/stage";
import { BlazeBolt, boltPath, Crackle, DimBolt, RodneyArt, SparkHand, WarmBolt, type Pt } from "./cast";
import { STORM } from "./LookTest";

// Three Flashes, same framing. Above: before the touch. Below: the touch.
const light = { ...lightOf(STORM), rim: "#fff0cf", k: 0.85 };
const TIP = { x: 610, y: 476 };
// 1 and 2: the shape Mike likes (LookTest's), untouched.
const SOFT = [
  boltPath([[1470, 176, 46], [1640, 326, 34], [1590, 333, 28], [1672, 478, 0]], "x", 12),
  boltPath([[1500, 10, 124], [1296, 322, 112], [1446, 336, 98], [1292, 548, 66], [1392, 558, 54], [1316, 724, 0]], "x", 20),
  boltPath([[1380, 268, 44], [1112, 398, 40], [1126, 350, 35], [930, 446, 28], [942, 408, 24], [748, 426, 0]], "y", 13),
];
const SPINES: Pt[][] = [[[1500, 0], [1296, 322], [1446, 336], [1292, 548], [1392, 558], [1316, 724]], [[1380, 268], [1112, 398], [1126, 350], [930, 446], [942, 408], [748, 426]], [[1470, 176], [1640, 326], [1590, 333], [1672, 478]]];
const MINUS: [number, number, number][] = [[1500, 152, 10], [1392, 158, 9], [1300, 306, 10], [1392, 312, 9], [1436, 372, 10], [1370, 436, 10], [1306, 520, 8], [1376, 596, 7], [1208, 350, 9], [1122, 384, 8], [1040, 396, 8], [952, 432, 7], [1576, 262, 7], [1626, 376, 6]];
// 3: sharper, thinner, many branches; Lefty is somebody.
const SHARP = [
  boltPath([[1540, 96, 22], [1668, 196, 16], [1632, 202, 13], [1730, 330, 0]], "x", 3),
  boltPath([[1650, 199, 9], [1640, 290, 7], [1656, 294, 6], [1626, 386, 0]], "x", 2),
  boltPath([[1410, 330, 24], [1548, 440, 17], [1512, 446, 14], [1604, 590, 0]], "x", 3),
  boltPath([[1524, 444, 10], [1470, 530, 8], [1488, 534, 6], [1452, 620, 0]], "x", 2),
  boltPath([[1300, 440, 22], [1160, 552, 16], [1192, 558, 13], [1078, 706, 0]], "x", 3),
  boltPath([[1172, 556, 9], [1196, 632, 7], [1182, 636, 6], [1204, 716, 0]], "x", 2),
  boltPath([[1390, 84, 22], [1218, 150, 16], [1250, 160, 13], [1086, 232, 0]], "x", 3),
  boltPath([[1484, 10, 106], [1322, 256, 92], [1434, 268, 82], [1296, 436, 62], [1384, 446, 54], [1276, 612, 36], [1332, 620, 30], [1262, 756, 0]], "x", 5),
  boltPath([[1330, 252, 17], [1222, 306, 13], [1234, 288, 12], [1112, 330, 12]], "y", 3),
  boltPath([[1136, 318, 50], [948, 398, 50], [968, 350, 40], [748, 426, 0]], "y", 6),
];
// What lights up: only the way that got there, from Rodney's tip to the cloud.
const SPARK = boltPath([[900, 428, 18], [716, 446, 19], [728, 426, 17], [612, 470, 8]], "y", 6);
const WAY: Record<number, string[]> = {
  1: [boltPath([[1500, 10, 124], [1296, 322, 112]], "x", 20), SOFT[2], SPARK],
  3: [boltPath([[1484, 10, 106], [1322, 256, 92]], "x", 5), SHARP[8], SHARP[9], SPARK],
};
const face = (x: number, y: number, k: number, mood: Mood) => <g transform={`translate(${x} ${y}) scale(${k})`}><CuteFace gap={42} r={21} blush="#ff9fd0" ink="#2a2160" mood={mood} /></g>;
const BEFORE: Mood = { look: [-1.1, 0.7], open: 0.35, brow: 0.35 }, TOUCH: Mood = { look: [-0.6, 0.4], open: 0.95, brow: 0.7 };

const Shot: React.FC<{ n: number; touch?: boolean; h: number }> = ({ n, touch, h }) => {
  const id = `f${n}${touch ? "t" : ""}`, S = 0.514;
  const f3 = (m: Mood) => <>{face(1408, 146, 0.86, m)}{face(1044, 354, 0.5, { ...m, look: [-1.4, 0.6] })}</>;
  const f1 = (m: Mood) => face(1362, 234, 1, m);
  const parts = n === 3 ? SHARP : SOFT;
  const lines = n === 3 ? ([[1500, 80, 9], [1390, 230, 9], [1408, 300, 8], [1330, 400, 8], [1344, 500, 7], [1296, 600, 6], [1100, 306, 6], [980, 392, 6]] as [number, number, number][]) : MINUS;
  return (
    <g>
      <clipPath id={`${id}clip`}><rect width={626} height={h} rx={24} /></clipPath>
      <g clipPath={`url(#${id}clip)`}>
        <rect width={626} height={h} fill={touch ? "url(#Cskyt)" : "url(#Csky)"} />
        <g transform={`scale(${S}) translate(-490 0)`}>
          {Array.from({ length: 34 }, (_, i) => { const x = 500 + rnd(i, 21) * 1200, y = 160 + rnd(i, 22) * 860; return Math.hypot(x - 700, y - 440) < 170 || Math.hypot(x - TIP.x, y - 626) < 170 || (x > 740 && x < 1740 && y < 720) ? null : <g key={i} transform={`translate(${x} ${y})`} opacity={0.7}><path d="M 0 -18 C 4 -9 9 -4 9 2 A 9 9 0 1 1 -9 2 C -9 -4 -4 -9 0 -18 Z" fill="#a9dcf5" /></g>; })}
          {touch ? null : <circle cx={716} cy={428} r={250} fill="url(#Cgap)" opacity={0.85} />}
          {n === 2 && !touch
            ? <WarmBolt id={id} parts={SOFT} spines={SPINES} minus={MINUS}>{f1(BEFORE)}</WarmBolt>
            : <DimBolt id={id} parts={parts} box={[740, 0, 1000, 760]} light={light} minus={touch ? [] : lines}>{touch ? null : n === 3 ? f3(BEFORE) : f1(BEFORE)}</DimBolt>}
          {touch ? <BlazeBolt id={`${id}z`} parts={WAY[n === 3 ? 3 : 1]} at={[640, 460]} reach={1240}>{n === 3 ? f3(TOUCH) : f1(TOUCH)}</BlazeBolt> : null}
          {/* the cloud */}
          {[520, 760, 1010, 1260, 1500, 1720].map((x, i) => <ellipse key={i} cx={x} cy={4 + (i % 2) * 14} rx={180} ry={86} fill="url(#Ccl)" />)}
          {[560, 720, 900, 1080, 1250, 1430, 1620].map((x, i) => <Crackle key={i} kind="minus" x={x} y={40 + (i % 2) * 20} r={13} o={0.8} />)}
          <path d={`M ${TIP.x - 17} 700 L ${TIP.x - 9} 1300 H ${TIP.x + 9} L ${TIP.x + 17} 700 Z`} fill="#aab4d8" />
          {touch ? <circle cx={618} cy={468} r={120} fill="url(#Cgap)" /> : null}
          <g transform={`translate(${TIP.x} ${TIP.y + 150})`}><RodneyArt id={`${id}r`} light={touch ? { ...light, rim: "#ffffff", x: 0.4, y: -0.9, k: 1 } : light} tie={-6} mood={touch ? { look: [1.4, -1.8], open: 0.9, brow: 0.7 } : { look: [1.7, -2], open: 0.35, brow: 0.35 }} /></g>
          {touch ? null : <g transform={`translate(${TIP.x + 4} ${TIP.y - 4}) rotate(-26)`}><SparkHand color="#ffd45e" core="#fffbe6" s={0.92} /></g>}
        </g>
      </g>
    </g>
  );
};

const NAMES = ["Today's Flash", "The same, a little lit", "Sharper, many branches"];
export const LightningFlashCompare: React.FC = () => (
  <BookFontGate>
    <AbsoluteFill style={{ background: "#120f33" }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <linearGradient id="Csky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#262260" /><stop offset=".6" stopColor="#4b4398" /><stop offset="1" stopColor="#8f7fcc" /></linearGradient>
          <linearGradient id="Cskyt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b3a8c" /><stop offset="1" stopColor="#8d92da" /></linearGradient>
          <linearGradient id="Ccl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a4290" /><stop offset="1" stopColor="#7d72c4" /></linearGradient>
          <radialGradient id="Cgap"><stop offset="0" stopColor="#fffdf0" /><stop offset=".18" stopColor="#ffeebc" stopOpacity=".75" /><stop offset=".5" stopColor="#d9c9ff" stopOpacity=".28" /><stop offset="1" stopColor="#b79cff" stopOpacity="0" /></radialGradient>
        </defs>
        {[1, 2, 3].map((n) => (
          <g key={n} transform={`translate(${8 + (n - 1) * 639} 0)`}>
            <circle cx={36} cy={42} r={27} fill="#ffd45e" /><text x={36} y={55} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} fill="#2b2440">{n}</text>
            <text x={78} y={54} fontFamily={FONT} fontWeight={600} fontSize={34} fill="#fff6d8">{NAMES[n - 1]}</text>
            <g transform="translate(0 84)"><Shot n={n} h={488} /></g>
            <text x={12} y={620} fontFamily={FONT} fontWeight={600} fontSize={30} fill="#cfe6ff">and at the touch:</text>
            <g transform="translate(0 640)"><Shot n={n} touch h={432} /></g>
          </g>
        ))}
        <Grain />
      </svg>
    </AbsoluteFill>
  </BookFontGate>
);

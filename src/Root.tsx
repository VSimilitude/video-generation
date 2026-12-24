import React from "react";
import { Composition } from "remotion";
import { VIDEOS } from "./videos/registry";
import { BOOKS } from "./books";
import { CastSheet, CAST_SHEET } from "./books/castsheet";
import { MoonLookTest, LOOK_TEST_FRAMES } from "./videos/moon/LookTest";
import { MoonSetSheet } from "./videos/moon/SetSheet";
import { MoonCastSheet } from "./videos/moon/CastSheet";
import { MoonLookTest2 } from "./videos/moon/LookTest2";
import { LightningLookTest } from "./videos/lightning/LookTest";
import { BoomMotion, BOOM_MOTION_FRAMES } from "./videos/lightning/BoomMotion";
import { LightningMoreSheet } from "./videos/lightning/MoreSheet";
import { PuffFaces } from "./videos/lightning/PuffFaces";
import { PuffMotion, PUFF_MOTION_FRAMES } from "./videos/lightning/PuffMotion";
import { LightningStoryboard } from "./videos/lightning/Storyboard";
import { LightningPuffs } from "./videos/lightning/PuffsTest";
import { LightningPuffSheet } from "./videos/lightning/PuffSheet";
import { LightningFlashCompare } from "./videos/lightning/FlashCompare";
import { TidesLooks2 } from "./videos/tides/LookSheet2";
import { TidesSets, TIDES_SETS } from "./videos/tides/SetTest";
import { NipperSheet } from "./videos/tides/NipperSheet";
import { TidesBanner, TIDES_BANNER_FRAMES } from "./videos/tides/BannerTest";

// One <Composition> per registered video. Everything — id, component, size and
// duration — comes from src/videos/registry.ts, which derives each duration
// from that video's timeline() and so from the generated narration manifest:
// re-run `npm run narration` after a script change and the durations follow.
//
// Registering a video is an entry in the registry, not an edit here.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      {VIDEOS.map((video) => (
        <Composition
          key={video.id}
          id={video.id}
          component={video.component}
          durationInFrames={video.durationInFrames}
          fps={video.fps}
          width={video.width}
          height={video.height}
        />
      ))}
      {/* 3D episodes render here only, never in the site bundle: the site plays
          the finished film (docs/PIPELINE-3D.md). */}
      <Composition id="MoonSetSheet" component={MoonSetSheet} durationInFrames={5} fps={30} width={1920} height={1080} />
      <Composition id="MoonCastSheet" component={MoonCastSheet} durationInFrames={90} fps={30} width={1920} height={1080} />
      <Composition id="MoonLookTest2" component={MoonLookTest2} durationInFrames={180} fps={30} width={1920} height={1080} />
      <Composition id="LightningLookTest" component={LightningLookTest} durationInFrames={90} fps={30} width={1920} height={1080} />
      <Composition id="TidesBanner" component={TidesBanner} durationInFrames={TIDES_BANNER_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="TidesLooks2" component={TidesLooks2} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="TidesSets" component={TidesSets} durationInFrames={TIDES_SETS} fps={30} width={1920} height={1080} />
      <Composition id="NipperSheet" component={NipperSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="LightningPuffs" component={LightningPuffs} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="LightningPuffSheet" component={LightningPuffSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="LightningFlashCompare" component={LightningFlashCompare} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="LightningStoryboard" component={LightningStoryboard} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="PuffMotion" component={PuffMotion} durationInFrames={PUFF_MOTION_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="PuffFaces" component={PuffFaces} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="LightningMoreSheet" component={LightningMoreSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
      <Composition id="BoomMotion" component={BoomMotion} durationInFrames={BOOM_MOTION_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="MoonLookTest" component={MoonLookTest} durationInFrames={LOOK_TEST_FRAMES} fps={30} width={1920} height={1080} />
      {/* Picture books: one frame per page (docs/books/BOOKS.md); register a
          book in src/books/registry.ts, not here. */}
      {BOOKS.map((b) => (
        <Composition
          key={b.id}
          id={b.id}
          component={b.component}
          durationInFrames={b.pages}
          fps={30}
          width={1600}
          height={1200}
        />
      ))}
      {/* The books' cast sheet: frame N is adapter N (npm run book:cast). */}
      <Composition
        id="BookCastSheet"
        component={CastSheet}
        durationInFrames={CAST_SHEET.frames}
        fps={30}
        width={CAST_SHEET.width}
        height={CAST_SHEET.height}
      />
    </>
  );
};

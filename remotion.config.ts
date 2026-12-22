import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// Real WebGL for the 3D episodes (ep 7 on). On the Mac this is Metal through ANGLE.
Config.setChromiumOpenGlRenderer("angle");

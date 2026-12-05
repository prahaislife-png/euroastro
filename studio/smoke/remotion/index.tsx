import React from "react";
import { AbsoluteFill, Composition, interpolate, registerRoot, spring, useCurrentFrame, useVideoConfig } from "remotion";

const Card: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = spring({ frame, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ background: "#0b1026", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          color: "#f4efe3",
          fontSize: 96,
          fontFamily: "sans-serif",
          fontWeight: 700,
          opacity: interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" }),
          transform: `translateY(${(1 - rise) * 80}px)`,
        }}
      >
        Remotion works
      </div>
    </AbsoluteFill>
  );
};

registerRoot(() => (
  <Composition id="Smoke" component={Card} durationInFrames={60} fps={30} width={1080} height={1920} />
));

import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const Reel: React.FC<{title: string; subtitle: string}> = ({title, subtitle}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scale = spring({frame, fps, config: {damping: 12}});
  const fade = interpolate(frame, [20, 40], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg,#833ab4,#fd1d1d,#fcb045)', justifyContent: 'center', alignItems: 'center', fontFamily: 'sans-serif', color: 'white', textAlign: 'center', padding: 80}}>
      <div style={{fontSize: 110, fontWeight: 800, transform: `scale(${scale})`}}>{title}</div>
      <div style={{fontSize: 56, marginTop: 40, opacity: fade}}>{subtitle}</div>
    </AbsoluteFill>
  );
};

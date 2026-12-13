import {AbsoluteFill, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

// Reel 1: "Nobody came to help me" – Beat-Montage + Lyric-Text (v3, ohne Klon) (Stil: stil/voice.md)
const fontFace = `
@font-face {font-family: 'Anton'; src: url('${staticFile('Anton-Regular.ttf')}');}
@font-face {font-family: 'Cinzel'; src: url('${staticFile('Cinzel.ttf')}'); font-weight: 400 900;}
`;
const RED = '#e0182d';

type Word = {t: number; text: string; key?: boolean};
type Phrase = {start: number; end: number; y: number; words: Word[]};

const phrases: Phrase[] = [
  {start: 0, end: 1.3, y: 560, words: [{t: 0, text: 'NOBODY', key: true}, {t: 0.3, text: 'CAME TO'}, {t: 0.6, text: 'HELP ME.'}]},
  {start: 1.3, end: 2.6, y: 600, words: [{t: 1.3, text: 'SO I STOPPED'}, {t: 1.75, text: 'WAITING.', key: true}]},
  {start: 2.6, end: 3.6, y: 640, words: [{t: 2.6, text: 'NOT THE'}, {t: 2.9, text: 'TIRED ONE.'}]},
  {start: 3.6, end: 4.5, y: 600, words: [{t: 3.6, text: 'NOT THE'}, {t: 3.85, text: 'DOUBTER.', key: true}]},
  {start: 4.5, end: 6.3, y: 560, words: [{t: 4.5, text: 'I FEED'}, {t: 4.85, text: 'THE ONE'}, {t: 5.2, text: 'WHO SHOWS'}, {t: 5.55, text: 'UP.', key: true}]},
  {start: 6.3, end: 7.3, y: 600, words: [{t: 6.3, text: 'EVERY'}, {t: 6.6, text: 'SINGLE'}, {t: 6.9, text: 'DAY.', key: true}]},
  {start: 7.3, end: 10.07, y: 520, words: [{t: 7.3, text: 'ESPECIALLY'}, {t: 7.7, text: 'WHEN'}, {t: 8.05, text: 'NOBODY', key: true}, {t: 8.5, text: 'IS WATCHING.'}]},
];

const Pop: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - at * fps;
  const s = spring({frame: f, fps, config: {damping: 14, stiffness: 220}});
  if (f < 0) return null;
  return <div style={{transform: `scale(${interpolate(s, [0, 1], [1.35, 1])})`, opacity: Math.min(1, s * 1.5)}}>{children}</div>;
};

const shadow = '0 3px 0 rgba(0,0,0,0.85), 0 0 6px rgba(0,0,0,0.6)';

const PhraseView: React.FC<{p: Phrase}> = ({p}) => (
  <div style={{position: 'absolute', top: p.y, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
    {p.words.map((w) => (
      <Pop key={w.text + w.t} at={w.t - p.start}>
        <div style={{
          fontFamily: w.key ? 'Anton' : 'Cinzel', fontWeight: 700,
          fontSize: w.key ? 160 : 82, lineHeight: 1.05, letterSpacing: w.key ? 2 : 6,
          color: w.key ? RED : 'white', textShadow: shadow, textAlign: 'center',
        }}>{w.text}</div>
      </Pop>
    ))}
  </div>
);

export const NobodyCame: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <style>{fontFace}</style>
      <OffthreadVideo src={staticFile('reel1-track.mp4')} muted />
      {phrases.map((p) => (
        <Sequence key={p.start} from={Math.round(p.start * fps)} durationInFrames={Math.round((p.end - p.start) * fps)}>
          <PhraseView p={p} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

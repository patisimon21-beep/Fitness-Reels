import {AbsoluteFill, Audio, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

// Reel 1 (Power): Stimme ElevenLabs Harry v4, Schnitte und Text auf die Wort-Zeitpunkte (Whisper)
const fontFace = `
@font-face {font-family: 'Anton'; src: url('${staticFile('Anton-Regular.ttf')}');}
@font-face {font-family: 'Cinzel'; src: url('${staticFile('Cinzel.ttf')}'); font-weight: 400 900;}
`;
const RED = '#e0182d';
type Word = {t: number; text: string; key?: boolean};
type Phrase = {start: number; end: number; y: number; words: Word[]};

const phrases: Phrase[] = [
  {start: 0, end: 1.4, y: 560, words: [{t: 0, text: 'NOBODY', key: true}, {t: 0.44, text: 'CAME TO'}, {t: 0.96, text: 'HELP ME.'}]},
  {start: 1.4, end: 3.02, y: 600, words: [{t: 1.4, text: 'SO I STOPPED'}, {t: 2.54, text: 'WAITING.', key: true}]},
  {start: 3.02, end: 4.58, y: 640, words: [{t: 3.02, text: 'NOT THE'}, {t: 3.98, text: 'TIRED ONE.'}]},
  {start: 4.58, end: 5.8, y: 600, words: [{t: 4.58, text: 'NOT THE'}, {t: 5.34, text: 'DOUBTER.', key: true}]},
  {start: 5.8, end: 7.78, y: 560, words: [{t: 5.8, text: 'I FEED'}, {t: 6.6, text: 'THE ONE'}, {t: 6.98, text: 'WHO SHOWS'}, {t: 7.46, text: 'UP.', key: true}]},
  {start: 7.78, end: 8.44, y: 700, words: [{t: 7.78, text: 'EVERY', key: true}]},
  {start: 8.44, end: 9.06, y: 700, words: [{t: 8.44, text: 'SINGLE', key: true}]},
  {start: 9.06, end: 10.4, y: 700, words: [{t: 9.06, text: 'DAY.', key: true}]},
  {start: 10.4, end: 13.6, y: 520, words: [{t: 10.4, text: 'ESPECIALLY'}, {t: 10.74, text: 'WHEN'}, {t: 11.6, text: 'NOBODY', key: true}, {t: 12.1, text: 'IS WATCHING.'}]},
];
// Zoom-Stoss auf geschriene Woerter
const punches = [0, 1.4, 2.54, 5.34, 7.46, 7.78, 8.44, 9.06, 11.6];

const Pop: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - at * fps;
  if (f < 0) return null;
  const s = spring({frame: f, fps, config: {damping: 14, stiffness: 240}});
  return <div style={{transform: `scale(${interpolate(s, [0, 1], [1.4, 1])})`, opacity: Math.min(1, s * 1.5)}}>{children}</div>;
};
const shadow = '0 3px 0 rgba(0,0,0,0.85), 0 0 6px rgba(0,0,0,0.6)';

const PhraseView: React.FC<{p: Phrase}> = ({p}) => (
  <div style={{position: 'absolute', top: p.y, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
    {p.words.map((w) => (
      <Pop key={w.text + w.t} at={w.t - p.start}>
        <div style={{fontFamily: w.key ? 'Anton' : 'Cinzel', fontWeight: 700, fontSize: w.key ? (p.words.length === 1 ? 230 : 160) : 82,
          lineHeight: 1.05, letterSpacing: w.key ? 2 : 6, color: w.key ? RED : 'white', textShadow: shadow, textAlign: 'center'}}>{w.text}</div>
      </Pop>
    ))}
  </div>
);

export const NobodyCamePower: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const zoom = 1 + punches.reduce((acc, p) => (t >= p ? acc + 0.07 * Math.exp(-(t - p) * 9) : acc), 0);
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <style>{fontFace}</style>
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        <OffthreadVideo src={staticFile('reel1-power.mp4')} muted />
      </AbsoluteFill>
      <Audio src={staticFile('harry-v4.m4a')} />
      {phrases.map((p) => (
        <Sequence key={p.start} from={Math.round(p.start * fps)} durationInFrames={Math.round((p.end - p.start) * fps)}>
          <PhraseView p={p} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

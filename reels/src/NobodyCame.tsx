import {AbsoluteFill, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

// Reel 1: "Nobody came to help me" – Klon-Effekt + Lyric-Text (Stil: stil/voice.md)
const fontFace = `
@font-face {font-family: 'Anton'; src: url('${staticFile('Anton-Regular.ttf')}');}
@font-face {font-family: 'Cinzel'; src: url('${staticFile('Cinzel.ttf')}'); font-weight: 400 900;}
`;
const RED = '#e0182d';

type Word = {t: number; text: string; key?: boolean};
type Phrase = {start: number; end: number; y: number; words: Word[]};

const phrases: Phrase[] = [
  {start: 0, end: 1.2, y: 250, words: [{t: 0, text: 'NOBODY', key: true}, {t: 0.35, text: 'CAME TO'}, {t: 0.65, text: 'HELP'}, {t: 0.95, text: 'ME.'}]},
  {start: 1.2, end: 2.6, y: 270, words: [{t: 1.25, text: 'SO I BROUGHT'}, {t: 1.7, text: 'MYSELF.', key: true}]},
  {start: 2.6, end: 5.0, y: 270, words: [{t: 2.6, text: 'EVERY VERSION'}, {t: 2.9, text: 'OF ME.', key: true}]},
  {start: 5.0, end: 7.2, y: 640, words: [{t: 5.0, text: 'ONLY ONE'}, {t: 5.45, text: 'GETS'}, {t: 5.8, text: 'TO WIN.', key: true}]},
  {start: 7.2, end: 9.1, y: 600, words: [{t: 7.2, text: 'I FEED'}, {t: 7.6, text: 'THE ONE'}, {t: 8.0, text: 'WHO SHOWS'}, {t: 8.4, text: 'UP.', key: true}]},
  {start: 9.1, end: 11.0, y: 640, words: [{t: 9.1, text: 'EVERY'}, {t: 9.5, text: 'SINGLE'}, {t: 9.9, text: 'DAY.', key: true}]},
  {start: 11.0, end: 13.8, y: 560, words: [{t: 11.0, text: 'ESPECIALLY'}, {t: 11.4, text: 'WHEN'}, {t: 11.75, text: 'NOBODY', key: true}, {t: 12.2, text: 'IS WATCHING.'}]},
];

// Beschriftung der Klone (Bildbereich 462..1458 px)
const labels = [
  {t: 3.3, text: 'TIRED', x: 150, y: 560},
  {t: 3.7, text: 'DOUBTING', x: 830, y: 540},
  {t: 4.1, text: 'SHOWED UP', x: 520, y: 640, key: true},
];

const Pop: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - at * fps;
  const s = spring({frame: f, fps, config: {damping: 14, stiffness: 220}});
  if (f < 0) return null;
  return <div style={{transform: `scale(${interpolate(s, [0, 1], [1.35, 1])})`, opacity: Math.min(1, s * 1.5)}}>{children}</div>;
};

const shadow = '0 0 18px rgba(0,0,0,0.9), 0 4px 10px rgba(0,0,0,0.9)';

const PhraseView: React.FC<{p: Phrase}> = ({p}) => (
  <div style={{position: 'absolute', top: p.y, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
    {p.words.map((w) => (
      <Pop key={w.text + w.t} at={w.t - p.start}>
        <div style={{
          fontFamily: w.key ? 'Anton' : 'Cinzel', fontWeight: 700,
          fontSize: w.key ? 150 : 74, lineHeight: 1.05, letterSpacing: w.key ? 2 : 6,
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
      <Sequence from={Math.round(2.6 * fps)} durationInFrames={Math.round(2.4 * fps)}>
        {labels.map((l) => (
          <div key={l.text} style={{position: 'absolute', left: l.x - 200, width: 400, top: l.y, display: 'flex', justifyContent: 'center'}}>
            <Pop at={l.t - 2.6}>
              <div style={{fontFamily: l.key ? 'Anton' : 'Cinzel', fontWeight: 700, fontSize: l.key ? 72 : 56, letterSpacing: l.key ? 2 : 4,
                color: l.key ? RED : 'white', textShadow: shadow, background: 'rgba(0,0,0,0.55)', padding: '4px 18px', borderRadius: 6}}>{l.text}</div>
            </Pop>
          </div>
        ))}
      </Sequence>
    </AbsoluteFill>
  );
};

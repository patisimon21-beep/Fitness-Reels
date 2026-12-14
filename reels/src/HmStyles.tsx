// Drei Halbmarathon-Reels in ganz unterschiedlichen Stilen: HmFilm (Kino), HmZine (Papier-Collage, Stop-Motion), HmHud (Telemetrie).
// Medien wie bei HmPop in public/hm (nicht im Git).
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, Easing, staticFile, useCurrentFrame, random} from 'remotion';
import data from './hmData.json';

const FPS = 30, W = 1080, H = 1920;
export const FILM_FRAMES = 480, ZINE_FRAMES = 450, HUD_FRAMES = 480;

const fh = typeof document !== 'undefined' ? delayRender('fonts2') : 0;
if (typeof document !== 'undefined') {
  Promise.all([['Anton', 'Anton-Regular.ttf', '400'], ['Cinzel', 'Cinzel.ttf', '400 900'], ['Inter', 'Inter.ttf', '100 900'], ['JetBrains Mono', 'JetBrainsMono.ttf', '100 800']]
    .map(([f, file, w]) => new FontFace(f, `url('${staticFile(file)}')`, {weight: w}).load().then((x) => document.fonts.add(x)))).then(() => continueRender(fh));
}
export const ease = (t: number, a: number, b: number, e = Easing.out(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const fade = (t: number, a: number, b: number, d = 0.4) => Math.min(ease(t, a, a + d, Easing.linear), 1 - ease(t, b - d, b, Easing.linear));
export const Sfx: React.FC<{at: number; name: string; vol?: number}> = ({at, name, vol = 0.5}) => (
  <Sequence from={Math.round(at * FPS)} layout="none"><Audio src={staticFile(`sfx/${name}.ogg`)} volume={vol} /></Sequence>);
export const clock = (s: number) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const mmss = (m: number) => `${Math.floor(m)}:${String(Math.round((m % 1) * 60)).padStart(2, '0')}`;

// Foto mit langsamer Kamerafahrt
export const Shot: React.FC<{src: string; t: number; a: number; b: number; fx?: number; fy?: number; z0?: number; z1?: number; style?: React.CSSProperties}> = ({src, t, a, b, fx = 0.5, fy = 0.4, z0 = 1.05, z1 = 1.2, style}) => (
  <AbsoluteFill style={{opacity: fade(t, a, b), overflow: 'hidden'}}>
    <Img src={staticFile(`hm/${src}.jpg`)} style={{width: W, height: H, objectFit: 'cover', objectPosition: `${fx * 100}% ${fy * 100}%`, transformOrigin: `${fx * 100}% ${fy * 100}%`,
      transform: `scale(${interpolate(t, [a, b], [z0, z1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})})`, ...style}} />
  </AbsoluteFill>);
// Clip (Ton leise), start/dur in Sekunden
export const Clip: React.FC<{file: string; t: number; a: number; b: number; from: number; z?: number; style?: React.CSSProperties; vol?: number; rate?: number}> = ({file, t, a, b, from, z = 1.35, style, vol = 0.3, rate = 1}) => (
  <Sequence from={Math.round(a * FPS)} durationInFrames={Math.round((b - a) * FPS)} layout="none">
    <AbsoluteFill style={{opacity: fade(t, a, b, 0.3), overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile(`hm/${file}.mp4`)} startFrom={Math.round(from * FPS)} volume={vol} playbackRate={rate} style={{width: W, height: H, objectFit: 'cover', transform: `scale(${z})`, ...style}} />
    </AbsoluteFill></Sequence>);

/* ========== 1) FILM: ruhig, warm, Kino-Balken, Cinzel ========== */
export const Grain: React.FC<{f: number; op?: number}> = ({f, op = 0.14}) => (
  <AbsoluteFill style={{opacity: op, mixBlendMode: 'overlay', backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${f % 7}'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")`,
    backgroundPosition: `${random('gx' + f) * 300}px ${random('gy' + f) * 300}px`}} />);
const Title: React.FC<{t: number; a: number; b: number; text: string; sub?: string; top?: number; size?: number}> = ({t, a, b, text, sub, top = 1430, size = 74}) => (
  <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontFamily: 'Cinzel', color: '#f6ead6', opacity: fade(t, a, b, 0.6), textShadow: '0 2px 30px rgba(0,0,0,0.7)',
    transform: `translateY(${(1 - ease(t, a, a + 1.2)) * 24}px)`}}>
    <div style={{fontSize: size, letterSpacing: 14 * (0.7 + 0.3 * ease(t, a, b)), fontWeight: 500}}>{text}</div>
    {sub && <div style={{fontFamily: 'Inter', fontSize: 30, letterSpacing: 10, marginTop: 22, opacity: 0.85, fontWeight: 300}}>{sub}</div>}
  </div>);
export const HmFilm: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  return (
    <AbsoluteFill style={{background: '#000', filter: 'sepia(0.22) saturate(1.1) contrast(1.06)'}}>
      <Shot src="p9" t={t} a={0} b={3} fx={0.5} fy={0.35} z0={1.0} z1={1.15} />
      <Shot src="p8" t={t} a={2.6} b={5.4} fx={0.45} fy={0.35} z0={1.18} z1={1.02} />
      <Clip file="a" t={t} a={5} b={8.8} from={5.5} z={1.5} />
      <Shot src="p2" t={t} a={8.4} b={11.2} fx={0.55} fy={0.4} z0={1.0} z1={1.18} />
      <Clip file="c" t={t} a={10.8} b={14} from={15.5} z={1.45} />
      <Shot src="p3" t={t} a={13.6} b={16} fx={0.5} fy={0.4} z0={1.12} z1={1.0} />
      <AbsoluteFill style={{background: 'rgba(255,150,60,0.16)', mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.65) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(transparent 55%, rgba(0,0,0,0.55))'}} />
      <Title t={t} a={0.4} b={2.8} text="09 · 08 · 2026" sub="NEUSTADT IN HOLSTEIN" size={64} />
      <Title t={t} a={3} b={5.2} text="SUNDAY, 7 AM" sub="THE START LINE" size={64} />
      <Title t={t} a={5.3} b={8.6} text="21.1 KM" sub="ONE STEP AT A TIME" />
      <Title t={t} a={8.7} b={11} text="SAME PACE" sub="EVERY SINGLE KILOMETRE" size={64} />
      <Title t={t} a={11.1} b={13.8} text="1:55:17" sub="FINISH" />
      <Title t={t} a={14} b={16} text="HER FIRST." sub="@SCHAUBEP" size={86} />
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 170, background: '#000'}} /><div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 170, background: '#000'}} />
      <Grain f={f} /><AbsoluteFill style={{background: '#000', opacity: Math.max(1 - ease(t, 0, 0.8, Easing.linear), ease(t, 15.4, 16, Easing.linear))}} />
      <Sfx at={0} name="swell" vol={0.5} /><Sfx at={5} name="rise" vol={0.4} /><Sfx at={10.8} name="hit" vol={0.5} /><Sfx at={13.6} name="applause" vol={0.35} /><Sfx at={14.2} name="sparkle" vol={0.4} />
    </AbsoluteFill>);
};

/* ========== 2) ZINE: Papier-Collage, Stop-Motion (10 fps), Schwarz/Gelb ========== */
const PAPER = '#efe6d2', BLK = '#111', YEL = '#ffd400';
const PAGES: {w: string; sub: string; ph: string; x: number; y: number; s: number; r: number; hl: boolean}[] = [
  {w: '21.1 KM', sub: 'SUNDAY RUN', ph: 'p9', x: 0.22, y: 0.52, s: 1.0, r: -3, hl: true},
  {w: 'TWO OF US', sub: 'NO ONE LEFT BEHIND', ph: 'p8', x: 0.3, y: 0.55, s: 1.0, r: 3, hl: false},
  {w: '5:26 /KM', sub: 'STEADY. NOT FAST. STEADY.', ph: 'p2', x: 0.5, y: 0.52, s: 1.0, r: -4, hl: true},
  {w: 'NO RUSH', sub: 'JUST GOOD VIBES', ph: 'p10', x: 0.3, y: 0.55, s: 1.0, r: 4, hl: false},
  {w: '1:55:17', sub: 'THE CLOCK STOPS', ph: 'p1', x: 0.5, y: 0.54, s: 1.0, r: -2, hl: true},
  {w: 'FIRST HALF', sub: 'MANY MORE TO COME', ph: 'p3', x: 0.5, y: 0.54, s: 1.0, r: 3, hl: false},
];
const PG = 2.0;
export const HmZine: React.FC = () => {
  const f = useCurrentFrame(); const sf = Math.floor(f / 3) * 3; const t = f / FPS; // Stop-Motion: Position/Drehung nur alle 3 Bilder neu
  const pi = Math.min(PAGES.length - 1, Math.floor(t / PG)); const lt = t - pi * PG; const P = PAGES[pi]; const last = t >= PAGES.length * PG;
  const jx = (k: string) => (random(k + sf) - 0.5) * 10;
  const pop = (a: number) => Math.min(1, Math.max(0, (lt - a) / 0.15));
  return (
    <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
      <AbsoluteFill style={{backgroundImage: `radial-gradient(${BLK}22 2.2px, transparent 2.5px)`, backgroundSize: '26px 26px', opacity: 0.35}} />
      {!last && <>
        <div style={{position: 'absolute', top: 120 + jx('a'), left: 50, right: 50, fontFamily: 'Anton', fontSize: Math.min(330, Math.round(930 / (P.w.length * 0.46))), whiteSpace: "nowrap", lineHeight: 1, color: BLK, transform: `rotate(${P.r * -0.6 + jx('r') / 8}deg) scale(${0.6 + 0.4 * pop(0.0)})`,
          opacity: pop(0.0), textAlign: 'center', letterSpacing: 2}}>
          <span style={{background: P.hl ? YEL : 'transparent', padding: '0 22px', boxDecorationBreak: 'clone'}}>{P.w}</span></div>
        <div style={{position: 'absolute', top: 470, left: 0, right: 0, textAlign: 'center', fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 38, letterSpacing: 6, color: PAPER, opacity: pop(0.4)}}>
          <span style={{background: BLK, padding: '10px 22px', transform: `rotate(${-P.r / 2}deg)`, display: 'inline-block'}}>{P.sub}</span></div>
        <div style={{position: 'absolute', left: 0, top: 560, width: W, height: 1400, opacity: pop(0.15),
          transform: `translate(${jx('px')}px, ${(1 - pop(0.15)) * 200 + jx('py')}px) rotate(${P.r + jx('pr') / 6}deg)`}}>
          <Img src={staticFile(`hm/cut/${P.ph}.png`)} style={{position: 'absolute', width: W * 1.1, left: -W * 0.05, top: 0, filter: 'drop-shadow(10px 0 0 #fff) drop-shadow(-10px 0 0 #fff) drop-shadow(0 10px 0 #fff) drop-shadow(0 -10px 0 #fff) drop-shadow(14px 18px 0 rgba(0,0,0,0.35))'}} />
        </div>
        <div style={{position: 'absolute', left: 60, bottom: 70, fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 30, color: BLK, opacity: 0.8}}>NO. {String(pi + 1).padStart(2, '0')} / 06</div>
        {pi % 2 === 0 && <div style={{position: 'absolute', right: 70, bottom: 90, width: 190, height: 190, borderRadius: 95, border: `8px solid ${BLK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Anton', fontSize: 48, color: BLK, transform: `rotate(${-14 + jx('st') / 3}deg)`, textAlign: 'center', lineHeight: 1}}>EUROPA<br />LAUF</div>}
      </>}
      {last && <AbsoluteFill style={{background: YEL, alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: 'Anton', fontSize: 190, color: BLK, textAlign: 'center', lineHeight: 1, transform: `rotate(${-3 + jx('l') / 8}deg)`}}>HALF<br />MARATHON<br />DONE.</div>
        <div style={{marginTop: 70, fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 44, background: BLK, color: YEL, padding: '12px 30px', letterSpacing: 4}}>@SCHAUBEP</div>
      </AbsoluteFill>}
      {PAGES.map((_, i) => <Sfx key={i} at={i * PG} name={i % 2 ? 'pop' : 'shutter'} vol={0.6} />)}
      <Sfx at={PAGES.length * PG} name="hit" vol={0.7} /><Sfx at={PAGES.length * PG + 0.2} name="applause" vol={0.35} />
    </AbsoluteFill>);
};

/* ========== 3) HUD: Telemetrie / Lauf-Computer, Cyan + Grün, Mono ========== */
const CY = '#00e5ff', GR = '#39ff88', BG = '#04080c';
const Frame: React.FC<{t: number}> = ({t}) => {
  const c = (s: React.CSSProperties) => <div style={{position: 'absolute', width: 90, height: 90, borderColor: CY, borderStyle: 'solid', borderWidth: 0, ...s}} />;
  return <AbsoluteFill>
    {c({top: 60, left: 50, borderTopWidth: 6, borderLeftWidth: 6})}{c({top: 60, right: 50, borderTopWidth: 6, borderRightWidth: 6})}
    {c({bottom: 60, left: 50, borderBottomWidth: 6, borderLeftWidth: 6})}{c({bottom: 60, right: 50, borderBottomWidth: 6, borderRightWidth: 6})}
    <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(transparent 0 3px, rgba(0,0,0,0.28) 3px 4px)'}} />
    <div style={{position: 'absolute', top: 80, left: 150, fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 28, color: CY, letterSpacing: 3}}>● REC  GPS LOCK  {Math.floor(t / 1) % 2 ? '▮▮▮▮' : '▮▮▮▯'}</div>
  </AbsoluteFill>;
};
const Stat: React.FC<{label: string; value: string; x: number; y: number; color?: string; size?: number}> = ({label, value, x, y, color = GR, size = 120}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'JetBrains Mono', color, textShadow: `0 0 24px ${color}88`}}>
    <div style={{fontSize: 26, letterSpacing: 6, opacity: 0.8, color: CY}}>{label}</div><div style={{fontSize: size, fontWeight: 800, lineHeight: 1.05}}>{value}</div></div>);
export const HmHud: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const route = data.route as [number, number][]; const sp = data.splits as number[];
  const p = ease(t, 6.2, 11.2, Easing.inOut(Easing.quad)); const km = data.km * p; const sec = 6917 * p; const idx = Math.min(sp.length - 1, Math.floor(km));
  const n = Math.max(2, Math.floor(p * route.length)); const pts = route.slice(0, n); const last = pts[pts.length - 1];
  const boot = 'INIT SENSORS… OK\nGPS… OK\nPULSE… OK\nEUROPALAUF · 09.08.2026';
  const shown = boot.slice(0, Math.floor(ease(t, 0.2, 1.6, Easing.linear) * boot.length));
  return (
    <AbsoluteFill style={{background: BG}}>
      <AbsoluteFill style={{opacity: fade(t, 0, 2.6, 0.01) * (1 - ease(t, 2.0, 2.6, Easing.linear))}}>
        <Img src={staticFile('hm/p9.jpg')} style={{width: W, height: H, objectFit: 'cover', opacity: 0.35, filter: 'grayscale(1) contrast(1.3)'}} />
        <div style={{position: 'absolute', left: 120, top: 760, whiteSpace: 'pre', fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 40, color: GR, lineHeight: 1.6}}>{shown}{f % 10 < 5 ? '█' : ''}</div></AbsoluteFill>
      <Clip file="a" t={t} a={2.6} b={6.3} from={5.7} z={1.5} vol={0.35} style={{filter: 'saturate(0.6) contrast(1.15) brightness(0.8) hue-rotate(160deg) sepia(0.3)'}} />
      {t >= 2.6 && t < 6.3 && <>
        <Stat label="DISTANCE" value="KM 03" x={90} y={1380} size={100} /><Stat label="PACE /KM" value="5:28" x={620} y={1380} color={CY} size={100} />
        <Stat label="HEART RATE" value="147" x={90} y={1590} color={CY} size={90} /></>}
      <AbsoluteFill style={{opacity: fade(t, 6, 11.4, 0.3)}}>
        <AbsoluteFill style={{background: BG}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><filter id="g2"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <line key={i} x1={0} x2={W} y1={200 + i * 150} y2={200 + i * 150} stroke={CY} strokeOpacity={0.12} />)}
          <path d={pts.map(([x, y], i) => `${i ? 'L' : 'M'}${90 + x * 900},${520 + y * 900}`).join(' ')} fill="none" stroke={GR} strokeWidth={9} strokeLinejoin="round" filter="url(#g2)" />
          <circle cx={90 + last[0] * 900} cy={520 + last[1] * 900} r={20 + 6 * Math.sin(t * 9)} fill={CY} filter="url(#g2)" /></svg>
        <Stat label="DISTANCE KM" value={km.toFixed(1)} x={90} y={170} size={150} /><Stat label="TIME" value={clock(sec)} x={90} y={1130} color={CY} size={110} />
        <Stat label={`SPLIT ${idx + 1}`} value={mmss(sp[idx])} x={700} y={1130} size={110} />
        <div style={{position: 'absolute', left: 90, right: 90, top: 1330, height: 200, display: 'flex', alignItems: 'flex-end', gap: 8}}>
          {sp.slice(0, idx + 1).map((s, i) => <div key={i} style={{flex: 1, height: Math.max(20, ((6.0 - s) / 1.4) * 200), background: i === idx ? CY : GR, opacity: 0.9}} />)}</div>
        <div style={{position: 'absolute', left: 90, top: 1580, fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 40, color: GR}}>EVEN SPLITS. NO FADE.</div>
      </AbsoluteFill>
      <Clip file="c" t={t} a={11.2} b={13.8} from={15.5} z={1.45} vol={0.4} style={{filter: 'saturate(0.7) contrast(1.15) brightness(0.85) hue-rotate(160deg) sepia(0.25)'}} />
      {t >= 11.2 && t < 13.8 && <><Stat label="FINISH" value="1:55:17" x={90} y={1500} size={150} /></>}
      <AbsoluteFill style={{opacity: ease(t, 13.7, 14.1, Easing.linear), background: BG}}>
        <Stat label="DISTANCE" value="21.2 KM" x={90} y={330} size={130} /><Stat label="TIME" value="1:55:17" x={90} y={600} color={CY} size={130} />
        <Stat label="AVG PACE" value="5:26 /KM" x={90} y={870} size={130} /><Stat label="AVG HR" value="147 BPM" x={90} y={1140} color={CY} size={130} />
        <div style={{position: 'absolute', left: 90, top: 1480, fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 56, color: GR}}>STATUS: FIRST HALF DONE ✔</div>
        <div style={{position: 'absolute', left: 90, top: 1580, fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 40, color: CY}}>@SCHAUBEP</div>
      </AbsoluteFill>
      <Frame t={t} />
      <Sfx at={0.2} name="tick" vol={0.5} /><Sfx at={2.6} name="whoosh" vol={0.5} /><Sfx at={6.2} name="rise" vol={0.4} /><Sfx at={11.2} name="hit" vol={0.6} /><Sfx at={13.7} name="sparkle" vol={0.5} />
    </AbsoluteFill>);
};

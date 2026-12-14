// Halbmarathon-Reel (Lauf-Stil: Schwarz + Rot). Daten aus GPX: src/hmData.json. Medien in public/hm (nicht im Git).
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, Easing,
  staticFile, useCurrentFrame, random} from 'remotion';
import data from './hmData.json';

export const HM_FRAMES = 900; // 30 s
const FPS = 30, RED = '#e0182d', BG = '#08080a', W = 1080, H = 1920;

const fontHandle = typeof document !== 'undefined' ? delayRender('fonts') : 0;
if (typeof document !== 'undefined') {
  Promise.all([['Inter', 'Inter.ttf', '100 900'], ['Space Grotesk', 'SpaceGrotesk.ttf', '300 700'], ['JetBrains Mono', 'JetBrainsMono.ttf', '100 800']].map(
    ([f, file, w]) => new FontFace(f, `url('${staticFile(file)}')`, {weight: w}).load().then((ff) => document.fonts.add(ff))))
    .then(() => continueRender(fontHandle));
}

const ease = (t: number, a: number, b: number, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
// Zeitplan (s), Raster 0,5 s (120 BPM) – passt zu den meisten Songs
const T = {hook: 0, route: 2.0, clipA: 4.5, burst: 9.5, bars: 13.5, clipC: 17.5, medal: 21.5, card: 24.5, end: 27.5, total: 30};
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const CUTS = [T.route, T.clipA, T.burst, T.bars, T.clipC, T.medal, T.card, T.end];

const Slogan: React.FC<{t: number; at: number; out: number; words: [string, boolean][]; top?: number; size?: number}> = ({t, at, out, words, top = 300, size = 112}) => {
  if (t < at - 0.05 || t > out + 0.4) return null;
  const o = 1 - ease(t, out, out + 0.3);
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: size,
      letterSpacing: -3, lineHeight: 1, opacity: o, textShadow: '0 4px 24px rgba(0,0,0,0.55)'}}>
      {words.map(([w, red], i) => {
        const p = ease(t, at + i * 0.18, at + i * 0.18 + 0.4);
        return <span key={i} style={{display: 'inline-block', marginRight: i < words.length - 1 ? 26 : 0, color: red ? RED : '#fff',
          opacity: p, transform: `translateY(${(1 - p) * 50}px) scale(${1.25 - 0.25 * p})`}}>{w}</span>;
      })}
    </div>
  );
};
const Label: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{fontFamily: 'JetBrains Mono', fontWeight: 600, fontSize: 30, letterSpacing: 6, color: 'rgba(255,255,255,0.6)', ...style}}>{children}</div>);
const Sparks: React.FC<{t: number; n?: number; seed: string; opacity?: number}> = ({t, n = 40, seed, opacity = 1}) => (
  <AbsoluteFill style={{opacity}}>{Array.from({length: n}).map((_, i) => {
    const x = random(seed + 'x' + i) * W, y0 = random(seed + 'y' + i) * H, sp = 20 + random(seed + 's' + i) * 60;
    const y = ((y0 - t * sp) % H + H) % H, s = 2 + random(seed + 'r' + i) * 4;
    return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s, background: RED,
      opacity: 0.25 + 0.5 * random(seed + 'o' + i), boxShadow: `0 0 ${s * 3}px ${RED}`}} />;
  })}</AbsoluteFill>);
const StatChip: React.FC<{t: number; at: number; k: string; v: string; style?: React.CSSProperties}> = ({t, at, k, v, style}) => {
  const p = ease(t, at, at + 0.4, Easing.out(Easing.back(1.6)));
  return <div style={{position: 'absolute', padding: '18px 30px', borderRadius: 22, background: 'rgba(10,10,12,0.88)', border: `2px solid rgba(224,24,45,0.8)`,
    transform: `scale(${p})`, opacity: p, ...style}}><Label style={{fontSize: 24, letterSpacing: 4}}>{k}</Label>
    <div style={{fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 60, color: '#fff', lineHeight: 1.1}}>{v}</div></div>;
};

// Medien-Look: leicht entsättigt, kontrastreich, rote Vignette, Lesbarkeits-Verlauf oben/unten
const Look: React.FC = () => (<>
  <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 38%, rgba(40,0,6,0.7) 100%)'}} />
  <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.35) 22%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.65) 100%)'}} /></>);
const FILTER = 'saturate(0.85) contrast(1.12) brightness(0.9)';

// Foto eng angeschnitten: Fokuspunkt (fx,fy) in 0..1, Zoom z0→z1, Eintritt seitlich + Weißblitz
const Shot: React.FC<{t: number; at: number; dur: number; src: string; fx: number; fy: number; z0: number; z1: number; from?: 'l' | 'r'; children?: React.ReactNode}> =
  ({t, at, dur, src, fx, fy, z0, z1, from = 'r', children}) => {
    const lt = t - at;
    const z = interpolate(lt, [0, dur], [z0, z1], {extrapolateRight: 'clamp'});
    const slide = (1 - ease(lt, 0, 0.22)) * (from === 'r' ? 1 : -1) * 260;
    const fl = 1 - ease(lt, 0, 0.18);
    return (
      <AbsoluteFill style={{overflow: 'hidden', background: BG}}>
        <AbsoluteFill style={{transform: `translateX(${slide}px) scale(${z})`, transformOrigin: `${fx * 100}% ${fy * 100}%`, filter: `${FILTER} blur(${(1 - ease(lt, 0, 0.2)) * 14}px)`}}>
          <Img src={staticFile(src)} style={{width: W, height: H, objectFit: 'cover', objectPosition: `${fx * 100}% ${fy * 100}%`}} />
        </AbsoluteFill>
        <Look />{children}
        <AbsoluteFill style={{background: '#fff', opacity: fl * 0.85}} />
      </AbsoluteFill>);
  };
const Vid: React.FC<{t: number; at: number; dur: number; src: string; from: number; fx: number; fy: number; z0: number; z1: number; vol?: number; children?: React.ReactNode}> =
  ({t, at, dur, src, from, fx, fy, z0, z1, vol = 0.4, children}) => {
    const lt = t - at;
    const z = interpolate(lt, [0, dur], [z0, z1], {extrapolateRight: 'clamp'});
    const r = ease(lt, 0, 0.5, Easing.inOut(Easing.cubic)) * 1300;
    return (
      <AbsoluteFill style={{clipPath: `circle(${r}px at 50% 55%)`, overflow: 'hidden', background: BG}}>
        <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${fx * 100}% ${fy * 100}%`}}>
          <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * FPS)} volume={vol}
            style={{width: W, height: H, objectFit: 'cover', objectPosition: `${fx * 100}% ${fy * 100}%`, filter: FILTER}} />
        </AbsoluteFill>
        <Look />{children}
      </AbsoluteFill>);
  };

// Route
const route = data.route as [number, number][];
const BOX = 900;
const pathD = (pts: [number, number][], box: number, ox: number, oy: number) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(ox + x * box).toFixed(1)},${(oy + y * box).toFixed(1)}`).join(' ');
const segLen = (() => { let L = 0; const o = [0]; for (let i = 1; i < route.length; i++) { L += Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]); o.push(L); } return o; })();
const atP = (p: number): [number, number] => { const tg = p * segLen[segLen.length - 1]; let i = segLen.findIndex((l) => l >= tg); if (i <= 0) i = 1;
  const f = (tg - segLen[i - 1]) / Math.max(1e-6, segLen[i] - segLen[i - 1]); return [route[i - 1][0] + (route[i][0] - route[i - 1][0]) * f, route[i - 1][1] + (route[i][1] - route[i - 1][1]) * f]; };

const RouteScene: React.FC<{t: number}> = ({t}) => {
  const lt = t - T.route;
  const p = ease(lt, 0.15, 2.2, Easing.inOut(Easing.cubic));
  const ox = (W - BOX) / 2, oy = 760;
  const [hx, hy] = atP(Math.max(0.001, p));
  const km = (data.km * p).toFixed(1);
  const d = pathD(route, BOX, ox, oy);
  const out = ease(t, T.clipA - 0.3, T.clipA);
  return (
    <AbsoluteFill style={{background: BG, opacity: 1 - out}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, rgba(224,24,45,${0.16 + 0.1 * p}) 0%, rgba(0,0,0,0) 58%)`}} />
      <Sparks t={t} seed="r" n={30} opacity={0.6} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        <path d={d} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
        <path d={d} fill="none" stroke={RED} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" filter="url(#glow)" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
      <div style={{position: 'absolute', left: ox + hx * BOX - 22, top: oy + hy * BOX - 22, width: 44, height: 44, borderRadius: 44, background: '#fff',
        boxShadow: `0 0 0 10px rgba(224,24,45,0.45), 0 0 50px 14px ${RED}`}} />
      <div style={{position: 'absolute', top: 1180, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 190, color: '#fff', letterSpacing: -5, lineHeight: 1}}>{km}<span style={{fontSize: 80, color: RED, marginLeft: 14}}>KM</span></div>
        <Label style={{marginTop: 22}}>NEUSTADT IN HOLSTEIN · 09.08.2026</Label>
      </div>
      <Slogan t={t} at={T.route + 0.2} out={T.clipA - 0.5} words={[['Go', false], ['the distance.', true]]} top={330} size={104} />
    </AbsoluteFill>);
};

// Pace-Balken: 21 Kilometer, alle fast gleich hoch = konstante Pace
const BarsScene: React.FC<{t: number}> = ({t}) => {
  const lt = t - T.bars;
  const sp = (data.splits as number[]).map((m) => m * 60);
  const lo = 4.6 * 60, hi = 6.0 * 60;
  const cur = Math.min(sp.length - 1, Math.floor(ease(lt, 0.3, 3.2, Easing.inOut(Easing.quad)) * sp.length));
  const left = 54, bw = 34, gap = 11, base = 1380, maxH = 620;
  const fade = ease(lt, 0, 0.3);
  const avgY = base - ((hi - 5.43 * 60) / (hi - lo)) * maxH;
  return (
    <AbsoluteFill style={{background: BG, opacity: fade}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 70%, rgba(224,24,45,0.2) 0%, rgba(0,0,0,0) 60%)'}} />
      <Sparks t={t} seed="b" n={24} opacity={0.5} />
      <div style={{position: 'absolute', top: 520, left: 0, right: 0, textAlign: 'center'}}>
        <Label>PACE · KM {cur + 1}</Label>
        <div style={{fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 190, lineHeight: 1.05, letterSpacing: -5, color: '#fff'}}>{fmt(sp[cur])}<span style={{fontSize: 56, color: 'rgba(255,255,255,0.5)'}}> /km</span></div>
      </div>
      {sp.map((s, i) => {
        const p = ease(lt, 0.3 + i * 0.14, 0.3 + i * 0.14 + 0.35, Easing.out(Easing.back(1.3)));
        const h = Math.max(30, ((hi - s) / (hi - lo)) * maxH) * p;
        return <div key={i} style={{position: 'absolute', left: left + i * (bw + gap), top: base - h, width: bw, height: h, borderRadius: 9, background: RED, boxShadow: '0 0 26px rgba(224,24,45,0.55)'}} />;
      })}
      <div style={{position: 'absolute', left: 40, right: 40, top: avgY, height: 3, background: 'rgba(255,255,255,0.8)', opacity: ease(lt, 3.0, 3.4)}} />
      <Label style={{position: 'absolute', top: 1410, left: 0, right: 0, textAlign: 'center', fontSize: 26}}>21 KILOMETER · KEIN EINBRUCH</Label>
      <Slogan t={t} at={T.bars + 0.3} out={T.clipC - 0.4} words={[['Same', false], ['pace.', true]]} top={300} />
      <Slogan t={t} at={T.bars + 2.0} out={T.clipC - 0.4} words={[['Every', false], ['km.', true]]} top={430} />
    </AbsoluteFill>);
};

// Roter Kreis wächst → Stats-Karte
const CardScene: React.FC<{t: number}> = ({t}) => {
  const lt = t - T.card;
  const r = ease(lt, 0, 0.6, Easing.inOut(Easing.cubic)) * 1300;
  const cardIn = ease(lt, 0.4, 1.0, Easing.out(Easing.back(1.3)));
  const stats: [string, string][] = [['DISTANZ', `${data.km} km`], ['ZEIT', data.moving], ['PACE', `${data.pace} /km`], ['Ø PULS', `${data.hr} bpm`]];
  const mini = pathD(route, 300, 30, 100);
  return (
    <AbsoluteFill style={{opacity: 1 - ease(t, T.end - 0.3, T.end)}}>
      <AbsoluteFill style={{background: RED, clipPath: `circle(${r}px at 50% 60%)`}} />
      <div style={{position: 'absolute', top: 470, left: 90, right: 90, padding: 50, borderRadius: 40, background: '#fff', opacity: cardIn,
        transform: `translateY(${(1 - cardIn) * 120}px) scale(${0.9 + 0.1 * cardIn})`, boxShadow: '0 40px 80px rgba(0,0,0,0.35)'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div><div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 52, color: '#111', letterSpacing: -1}}>Half Marathon</div>
            <div style={{fontFamily: 'JetBrains Mono', fontSize: 24, color: '#888', marginTop: 6, letterSpacing: 2}}>09.08.2026 · EUROPALAUF</div></div>
          <svg width={250} height={170} viewBox="0 0 360 250"><path d={mini} fill="none" stroke={RED} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round"
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(lt, 0.7, 1.9, Easing.inOut(Easing.cubic))} transform="translate(0 -50)" /></svg>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '34px 20px', marginTop: 20}}>
          {stats.map(([k, v], i) => { const p = ease(lt, 0.9 + i * 0.16, 1.3 + i * 0.16);
            return <div key={k} style={{opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
              <div style={{fontFamily: 'JetBrains Mono', fontWeight: 600, fontSize: 24, letterSpacing: 4, color: '#999'}}>{k}</div>
              <div style={{fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 66, color: '#111', letterSpacing: -2}}>{v}</div></div>; })}
        </div>
        <div style={{marginTop: 30, padding: '16px 24px', borderRadius: 18, background: 'rgba(224,24,45,0.1)', fontFamily: 'Inter', fontWeight: 700, fontSize: 32, color: RED, opacity: ease(lt, 1.7, 2.1)}}>
          Erster Halbmarathon. Fast jeder km gleich schnell.</div>
      </div>
      <Slogan t={t} at={T.card + 1.6} out={T.end - 0.3} words={[['21.1', false], ['done.', true]]} top={1390} />
    </AbsoluteFill>);
};

const Flashes: React.FC<{t: number}> = ({t}) => {
  const o = CUTS.reduce((a, c) => a + (t >= c && t < c + 0.3 ? 0.55 * (1 - (t - c) / 0.3) : 0), 0);
  return <AbsoluteFill style={{background: '#fff', opacity: o, pointerEvents: 'none'}} />;
};
const Sfx: React.FC<{at: number; name: string; vol?: number}> = ({at, name, vol = 0.5}) => (
  <Sequence from={Math.round(at * FPS)} layout="none"><Audio src={staticFile(`sfx/${name}.ogg`)} volume={vol} /></Sequence>);

export const HmReel: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const punch = CUTS.concat([0]).reduce((a, c) => a + (t >= c ? 0.035 * Math.exp(-(t - c) * 8) : 0), 1);
  const shake = CUTS.some((c) => t >= c && t < c + 0.25) ? Math.sin(t * 120) * 6 : 0;
  const rng = (a: number, b: number) => t >= a && t < b;
  return (
    <AbsoluteFill style={{background: BG}}>
      <AbsoluteFill style={{transform: `scale(${punch}) translateX(${shake}px)`}}>
        {/* 1 Hook */}
        {rng(0, T.route + 0.1) && <Shot t={t} at={0} dur={T.route} src="hm/p8.jpg" fx={0.42} fy={0.3} z0={1.9} z1={1.55} from="l">
          <Slogan t={t} at={0.15} out={T.route - 0.3} words={[['Her', false], ['first', true]]} top={300} size={150} />
          <Slogan t={t} at={0.55} out={T.route - 0.3} words={[['half marathon.', false]]} top={470} size={118} />
        </Shot>}
        {/* 2 Route */}
        {rng(T.route, T.clipA + 0.3) && <RouteScene t={t} />}
        {/* 3 Clip A */}
        {rng(T.clipA, T.burst + 0.1) && <Vid t={t} at={T.clipA} dur={T.burst - T.clipA} src="hm/a.mp4" from={6.0} fx={0.5} fy={0.62} z0={1.75} z1={1.45}>
          <Slogan t={t} at={T.clipA + 0.4} out={T.burst - 0.4} words={[['Run', false], ['together.', true]]} top={300} />
          <StatChip t={t} at={T.clipA + 0.9} k="KM 3" v="5:28 /km" style={{left: 70, top: 1380}} />
        </Vid>}
        {/* 4 Foto-Burst */}
        {rng(T.burst, T.bars + 0.1) && <>
          {rng(T.burst, T.burst + 1) && <Shot t={t} at={T.burst} dur={1} src="hm/p1.jpg" fx={0.42} fy={0.4} z0={1.9} z1={1.65} from="r"><Slogan t={t} at={T.burst + 0.05} out={T.burst + 0.95} words={[['Smile.', true]]} top={300} size={150} /></Shot>}
          {rng(T.burst + 1, T.burst + 2) && <Shot t={t} at={T.burst + 1} dur={1} src="hm/p2.jpg" fx={0.55} fy={0.4} z0={1.7} z1={1.45} from="l"><Slogan t={t} at={T.burst + 1.05} out={T.burst + 1.95} words={[['Wave.', true]]} top={300} size={150} /></Shot>}
          {rng(T.burst + 2, T.burst + 3) && <Shot t={t} at={T.burst + 2} dur={1} src="hm/p10.jpg" fx={0.4} fy={0.36} z0={1.6} z1={1.35} from="r"><Slogan t={t} at={T.burst + 2.05} out={T.burst + 2.95} words={[['Laugh.', true]]} top={300} size={150} /></Shot>}
          {rng(T.burst + 3, T.bars + 0.1) && <Shot t={t} at={T.burst + 3} dur={1} src="hm/p4.jpg" fx={0.45} fy={0.38} z0={1.9} z1={1.6} from="l"><Slogan t={t} at={T.burst + 3.05} out={T.burst + 3.95} words={[['Repeat.', true]]} top={300} size={150} /></Shot>}
        </>}
        {/* 5 Pace */}
        {rng(T.bars, T.clipC + 0.1) && <BarsScene t={t} />}
        {/* 6 Zielbogen */}
        {rng(T.clipC, T.medal + 0.1) && <Vid t={t} at={T.clipC} dur={T.medal - T.clipC} src="hm/c.mp4" from={3.6} fx={0.45} fy={0.62} z0={1.7} z1={1.5}>
          <Slogan t={t} at={T.clipC + 0.4} out={T.medal - 0.4} words={[['Finish', false], ['line.', true]]} top={300} />
          <StatChip t={t} at={T.clipC + 1.0} k="ZEIT" v={data.moving} style={{right: 70, top: 1380}} />
        </Vid>}
        {/* 7 Medaillen */}
        {rng(T.medal, T.card + 0.1) && <>
          {rng(T.medal, T.medal + 1.2) && <Shot t={t} at={T.medal} dur={1.2} src="hm/p9.jpg" fx={0.52} fy={0.4} z0={1.3} z1={1.15} from="l"><Slogan t={t} at={T.medal + 0.05} out={T.medal + 1.1} words={[['Before.', false]]} top={300} size={120} /></Shot>}
          {rng(T.medal + 1.2, T.card + 0.1) && <Shot t={t} at={T.medal + 1.2} dur={1.8} src="hm/p3.jpg" fx={0.45} fy={0.4} z0={1.3} z1={1.1} from="r"><Slogan t={t} at={T.medal + 1.25} out={T.card - 0.3} words={[['After.', true]]} top={300} size={140} /></Shot>}
        </>}
        {/* 8 Karte */}
        {rng(T.card, T.end + 0.1) && <CardScene t={t} />}
        {/* 9 Ende */}
        {t >= T.end && <Shot t={t} at={T.end} dur={T.total - T.end} src="hm/p10.jpg" fx={0.4} fy={0.36} z0={1.5} z1={1.25} from="r">
          <Slogan t={t} at={T.end + 0.2} out={T.total + 1} words={[['First', false], ['of many.', true]]} top={300} size={120} />
          <div style={{position: 'absolute', top: 1500, left: 0, right: 0, textAlign: 'center', opacity: ease(t, T.end + 1.2, T.end + 1.7)}}>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 60, color: '#fff'}}>@schaubep</div><Label style={{marginTop: 8}}>FOLLOW THE RUN</Label></div>
        </Shot>}
      </AbsoluteFill>
      <Flashes t={t} />
      {/* Ton: nur Effekte + Originalton der Clips, KEINE Musik (Song in der Instagram-App) */}
      {CUTS.map((c, i) => <Sfx key={'w' + i} at={c - 0.1} name="whoosh" vol={0.5} />)}
      <Sfx at={0} name="kick" vol={0.7} /><Sfx at={0.1} name="hit" vol={0.5} />
      {CUTS.map((c, i) => <Sfx key={'k' + i} at={c} name="kick" vol={0.45} />)}
      {[0, 1, 2, 3].map((k) => <Sfx key={'s' + k} at={T.burst + k} name="shutter" vol={0.7} />)}
      <Sfx at={T.route} name="rise" vol={0.4} /><Sfx at={T.bars + 0.3} name="tick" vol={0.5} />
      {Array.from({length: 7}).map((_, k) => <Sfx key={'t' + k} at={T.bars + 0.6 + k * 0.4} name="tick" vol={0.3} />)}
      <Sfx at={T.clipC + 2.0} name="applause" vol={0.45} />
      <Sfx at={T.card - 1.0} name="swell" vol={0.4} /><Sfx at={T.medal + 1.2} name="pop" vol={0.5} />
      <Sfx at={T.card + 1.6} name="sparkle" vol={0.5} /><Sfx at={T.end + 0.2} name="sparkle" vol={0.4} />
    </AbsoluteFill>);
};

// Runde 2 (Halbmarathon): HmZine2 (Papier-Collage, mehr Seiten, Clips, Finisher-Foto), HmCin (Kino, Slow-Mo, Kapitel), HmCineZine (Kino-Look + Papier-Streifen hinter den Läufern).
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, Easing, interpolate, staticFile, useCurrentFrame, random} from 'remotion';
import data from './hmData.json';
import {ease, fade, Sfx, Shot, Clip, Grain, clock, mmss} from './HmStyles';

const FPS = 30, W = 1080, H = 1920;
export const ZINE2_FRAMES = 600, CIN_FRAMES = 870, CZ_FRAMES = 600;
const PAPER = '#efe6d2', CREAM = '#f3ead7', BLK = '#111', YEL = '#ffd400', GOLD = '#e9c98a';
const OUT = 'drop-shadow(10px 0 0 #fff) drop-shadow(-10px 0 0 #fff) drop-shadow(0 10px 0 #fff) drop-shadow(0 -10px 0 #fff) drop-shadow(14px 18px 0 rgba(0,0,0,0.35))';
const route = data.route as [number, number][];
const pathD = (pts: [number, number][], box: number, ox: number, oy: number) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(ox + x * box).toFixed(1)},${(oy + y * box).toFixed(1)}`).join(' ');

/* ---------- gemeinsam ---------- */
const Dust: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>{Array.from({length: 44}).map((_, i) => {
    const s = 3 + random('ds' + i) * 5; const y = (((random('dy' + i) * H - t * (18 + random('dv' + i) * 40)) % H) + H) % H;
    return <div key={i} style={{position: 'absolute', left: random('dx' + i) * W + Math.sin(t + i) * 14, top: y, width: s, height: s, borderRadius: s, background: '#fff3d6', opacity: 0.2 + random('do' + i) * 0.4, filter: 'blur(1px)'}} />; })}</AbsoluteFill>);
const Grade: React.FC = () => (<>
  <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,95,125,0.35), rgba(0,0,0,0) 55%)', mixBlendMode: 'soft-light'}} />
  <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(255,140,40,0.30), rgba(0,0,0,0) 55%)', mixBlendMode: 'soft-light'}} />
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, transparent 40%, rgba(0,0,0,0.6) 100%)'}} /></>);
const Bars: React.FC<{h: number}> = ({h}) => (<>
  <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: h, background: '#000'}} /><div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: h, background: '#000'}} /></>);
const Flare: React.FC<{t: number; cuts: number[]}> = ({t, cuts}) => {
  const c = cuts.filter((x) => t >= x && t < x + 0.7)[0]; if (c === undefined) return null; const l = (t - c) / 0.7;
  return <div style={{position: 'absolute', top: 955, left: 0, right: 0, height: 8, transform: `scaleX(${0.3 + l * 1.2})`, opacity: (1 - l) * 0.9, mixBlendMode: 'screen', filter: 'blur(3px)',
    background: 'linear-gradient(90deg, transparent, #4fd8ff 25%, #fff 50%, #4fd8ff 75%, transparent)'}} />;
};

/* ========== 1) ZINE 2 ========== */
type Pg = {k: 'cut' | 'clip' | 'route' | 'photo' | 'end'; w: string; sub: string; d: number; ph?: string; r?: number; hl?: boolean; from?: number; fx?: number; fy?: number; z?: number; stamp?: string; cap?: string};
const PG2: Pg[] = [
  {k: 'cut', w: '21.1 KM', sub: 'SUNDAY RUN', ph: 'p9', r: -3, hl: true, d: 1.5},
  {k: 'cut', w: 'TWO OF US', sub: 'NO ONE LEFT BEHIND', ph: 'p8', r: 3, d: 1.5},
  {k: 'clip', w: 'ON THE MOVE', sub: 'KM 3 · 5:28 /KM', from: 5.8, r: -2, hl: true, d: 1.8},
  {k: 'cut', w: '5:26 /KM', sub: 'STEADY. NOT FAST. STEADY.', ph: 'p2', r: -4, hl: true, d: 1.5},
  {k: 'cut', w: 'NO RUSH', sub: 'JUST GOOD VIBES', ph: 'p10', r: 4, d: 1.5},
  {k: 'clip', w: 'SAME PACE', sub: 'EVERY SINGLE KM', from: 7.4, r: 2, d: 1.8},
  {k: 'route', w: '21.2 KM', sub: 'THE WHOLE STORY', hl: true, d: 2.4},
  {k: 'photo', w: '1:55:17', sub: 'THE CLOCK STOPS', ph: 'p3', r: -2, stamp: 'FINISHER', cap: 'MEDAL. EARNED.', fx: 0.5, fy: 0.4, z: 1, d: 2.6},
  {k: 'photo', w: 'WORTH IT', sub: 'NOW BREAKFAST', ph: 'p4', r: 2, hl: true, cap: 'FIRST HALF DONE', fx: 0.62, fy: 0.5, z: 1.55, d: 2.0},
  {k: 'end', w: '', sub: '', d: 3.4},
];
const Tape: React.FC<{style: React.CSSProperties}> = ({style}) => <div style={{position: 'absolute', width: 190, height: 56, background: 'rgba(255,212,0,0.8)', ...style}} />;
const Pol: React.FC<{r: number; w: number; h: number; top: number; cap?: string; children: React.ReactNode; jx: number; jy: number; p: number}> = ({r, w, h, top, cap, children, jx, jy, p}) => (
  <div style={{position: 'absolute', left: (W - w - 56) / 2 + jx, top: top + jy + (1 - p) * 300, width: w, height: h, padding: '28px 28px 120px', background: '#fff', boxShadow: '16px 20px 0 rgba(0,0,0,0.3)',
    transform: `rotate(${r}deg) scale(${0.85 + 0.15 * p})`, opacity: p}}>
    <div style={{width: w, height: h, overflow: 'hidden', position: 'relative', background: '#222'}}>{children}</div>
    <div style={{position: 'absolute', bottom: 34, left: 0, right: 0, textAlign: 'center', fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 40, letterSpacing: 4, color: BLK}}>{cap}</div>
    <Tape style={{top: -28, left: 60, transform: 'rotate(-8deg)'}} /><Tape style={{top: -28, right: 60, transform: 'rotate(7deg)'}} /></div>);
const Zpage: React.FC<{P: Pg; i: number}> = ({P, i}) => {
  const f = useCurrentFrame(); const sf = Math.floor(f / 3) * 3; const lt = f / FPS;
  const jx = (k: string) => (random(k + sf + i) - 0.5) * 10; const pop = (a: number) => Math.min(1, Math.max(0, (lt - a) / 0.15));
  const r = P.r ?? 0;
  if (P.k === 'end') return (
    <AbsoluteFill style={{background: YEL, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: 'Anton', fontSize: 190, color: BLK, textAlign: 'center', lineHeight: 1, transform: `rotate(${-3 + jx('l') / 8}deg) scale(${0.7 + 0.3 * pop(0)})`}}>HALF<br />MARATHON<br />DONE.</div>
      <div style={{marginTop: 70, fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 44, background: BLK, color: YEL, padding: '12px 30px', letterSpacing: 4, opacity: pop(0.5)}}>@SCHAUBEP</div></AbsoluteFill>);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 110 + jx('a'), left: 40, right: 40, fontFamily: 'Anton', fontSize: Math.min(330, Math.round(950 / (P.w.length * 0.46))), whiteSpace: 'nowrap', lineHeight: 1, color: BLK,
        transform: `rotate(${r * -0.6 + jx('r') / 8}deg) scale(${0.6 + 0.4 * pop(0)})`, opacity: pop(0), textAlign: 'center', letterSpacing: 2}}>
        <span style={{background: P.hl ? YEL : 'transparent', padding: '0 22px'}}>{P.w}</span></div>
      <div style={{position: 'absolute', top: 440, left: 0, right: 0, textAlign: 'center', fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 38, letterSpacing: 6, color: PAPER, opacity: pop(0.35)}}>
        <span style={{background: BLK, padding: '10px 22px', transform: `rotate(${-r / 2}deg)`, display: 'inline-block'}}>{P.sub}</span></div>
      {P.k === 'cut' && <div style={{position: 'absolute', left: 0, top: 560, width: W, height: 1300, opacity: pop(0.15), transform: `translate(${jx('px')}px, ${(1 - pop(0.15)) * 200 + jx('py')}px) rotate(${r + jx('pr') / 6}deg)`}}>
        <Img src={staticFile(`hm/cut/${P.ph}.png`)} style={{position: 'absolute', width: W * 1.1, left: -W * 0.05, top: 0, filter: OUT}} /></div>}
      {P.k === 'clip' && <Pol r={r} w={860} h={1020} top={560} cap={P.sub} jx={jx('cx')} jy={jx('cy')} p={pop(0.1)}>
        <OffthreadVideo src={staticFile('hm/a.mp4')} startFrom={Math.round((P.from ?? 5.8) * FPS)} volume={0.3} style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.5)'}} /></Pol>}
      {P.k === 'photo' && <>
        <Pol r={r} w={860} h={1020} top={560} cap={P.cap} jx={jx('cx')} jy={jx('cy')} p={pop(0.1)}>
          <Img src={staticFile(`hm/${P.ph}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(P.fx ?? 0.5) * 100}% ${(P.fy ?? 0.4) * 100}%`, transformOrigin: `${(P.fx ?? 0.5) * 100}% ${(P.fy ?? 0.4) * 100}%`,
            transform: `scale(${(P.z ?? 1) * (1 + lt * 0.03)})`}} /></Pol>
        {P.stamp && <div style={{position: 'absolute', right: 40, top: 1380, padding: '0 30px', background: YEL, border: `10px solid ${BLK}`, fontFamily: 'Anton', fontSize: 150, color: BLK,
          transform: `rotate(${-10 + jx('s') / 3}deg) scale(${0.3 + 0.7 * pop(0.6)})`, opacity: pop(0.6)}}>{P.stamp}</div>}
        {P.stamp && lt > 0.5 && Array.from({length: 46}).map((_, n) => { const y = -60 + (lt - 0.5) * (500 + random('cs' + n) * 600) - random('cy' + n) * 300; if (y > H) return null;
          return <div key={n} style={{position: 'absolute', left: random('cx' + n) * W, top: y, width: 18, height: 18, background: n % 2 ? BLK : YEL, transform: `rotate(${random('cr' + n) * 360 + lt * 300}deg)`}} />; })}</>}
      {P.k === 'route' && <>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {[YEL, BLK].map((c, n) => <path key={n} transform={n ? '' : 'translate(10,10)'} d={pathD(route, 900, 90, 640)} fill="none" stroke={c} strokeWidth={n ? 14 : 22} strokeLinejoin="round" strokeLinecap="round" pathLength={1}
            strokeDasharray={1} strokeDashoffset={1 - ease(lt, 0.2, 1.6, Easing.inOut(Easing.cubic))} />)}</svg>
        {[['1:55:17', 'TIME'], ['5:26', 'MIN / KM'], ['147', 'AVG HR']].map(([v, l], n) => <div key={n} style={{position: 'absolute', left: 90 + (n % 2) * 40, top: 1080 + n * 230, opacity: pop(0.9 + n * 0.2), transform: `rotate(${n % 2 ? 2 : -2}deg)`}}>
          <span style={{fontFamily: 'Anton', fontSize: 200, color: BLK, background: n === 1 ? YEL : 'transparent', padding: '0 14px'}}>{v}</span>
          <span style={{fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 40, marginLeft: 20}}>{l}</span></div>)}</>}
      <Sfx at={0} name={i % 2 ? 'pop' : 'shutter'} vol={0.6} />{P.stamp && <Sfx at={0.6} name="hit" vol={0.7} />}{P.k === 'route' && <Sfx at={0.2} name="rise" vol={0.4} />}
    </AbsoluteFill>);
};
export const HmZine2: React.FC = () => {
  const f = useCurrentFrame(); let acc = 0;
  const tick = 'HALF MARATHON ★ NEUSTADT IN HOLSTEIN ★ 09.08.2026 ★ 21.1 KM ★ ';
  return (
    <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
      <AbsoluteFill style={{backgroundImage: `radial-gradient(${BLK}22 2.2px, transparent 2.5px)`, backgroundSize: '26px 26px', opacity: 0.35}} />
      {PG2.map((P, i) => { const from = Math.round(acc * FPS); acc += P.d; return <Sequence key={i} from={from} durationInFrames={Math.round(P.d * FPS)}><Zpage P={P} i={i} /></Sequence>; })}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 84, background: BLK, overflow: 'hidden', whiteSpace: 'nowrap', fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 38, lineHeight: '84px', color: PAPER, letterSpacing: 4}}>
        <div style={{transform: `translateX(${-(f * 9) % 1500}px)`}}>{tick.repeat(6)}</div></div>
      <Sfx at={acc - 3.4 + 0.2} name="applause" vol={0.35} />
    </AbsoluteFill>);
};

/* ========== 2) CIN: Kino, Slow-Mo, Kapitel ========== */
const Sub: React.FC<{t: number; a: number; b: number; text: string}> = ({t, a, b, text}) => (
  <div style={{position: 'absolute', top: 1650, left: 60, right: 60, textAlign: 'center', fontFamily: 'Cinzel', fontSize: 50, letterSpacing: 7, color: '#f6ead6', opacity: fade(t, a, b, 0.5), textShadow: '0 2px 20px #000'}}>{text}</div>);
const Chap: React.FC<{t: number; a: number; b: number; n: string; text: string}> = ({t, a, b, n, text}) => (
  <div style={{position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', fontFamily: 'Cinzel', color: GOLD, opacity: fade(t, a, b, 0.6)}}>
    <div style={{fontSize: 30, letterSpacing: 12}}>{n}</div><div style={{fontSize: 40, letterSpacing: 16, marginTop: 6}}>{text}</div></div>);
const CUTS_C = [4, 6.5, 10, 12.5, 16.5, 19.5, 23, 25.5];
export const HmCin: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS; const flick = 0.96 + random('fl' + f) * 0.04;
  const p = ease(t, 12.8, 16.6, Easing.inOut(Easing.cubic)); const km = data.km * p; const sp = data.splits as number[];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{opacity: flick, filter: 'contrast(1.12) saturate(1.1)'}}>
        <Shot src="p9" t={t} a={1} b={4.6} fx={0.5} fy={0.35} z0={1.0} z1={1.16} />
        <Shot src="p8" t={t} a={4} b={7} fx={0.45} fy={0.35} z0={1.2} z1={1.02} />
        <Clip file="a" t={t} a={6.5} b={10.5} from={6.6} z={1.5} rate={0.5} vol={0} />
        <Shot src="p2" t={t} a={10} b={13} fx={0.55} fy={0.4} z0={1.0} z1={1.18} />
        <AbsoluteFill style={{opacity: fade(t, 12.5, 17, 0.6), background: '#05080b'}}>
          <svg width={W} height={H} style={{position: 'absolute'}}><defs><filter id="gg"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
            <path d={pathD(route.slice(0, Math.max(2, Math.floor(p * route.length))), 900, 90, 430)} fill="none" stroke={GOLD} strokeWidth={4} strokeLinejoin="round" filter="url(#gg)" /></svg>
          <div style={{position: 'absolute', top: 830, left: 0, right: 0, textAlign: 'center', fontFamily: 'Cinzel', fontSize: 200, color: '#f6ead6', lineHeight: 1}}>{km.toFixed(1)}</div>
          <div style={{position: 'absolute', top: 1050, left: 0, right: 0, textAlign: 'center', fontFamily: 'Cinzel', fontSize: 38, letterSpacing: 22, color: GOLD}}>KILOMETRES</div>
          <div style={{position: 'absolute', top: 1220, left: 70, right: 70, display: 'flex', justifyContent: 'space-between', fontFamily: 'Cinzel', color: '#f6ead6', textAlign: 'center'}}>
            {[[clock(6917 * p), 'TIME'], [mmss(sp[Math.min(sp.length - 1, Math.floor(km))]), 'PER KM'], ['147', 'AVG PULSE']].map(([v, l]) => <div key={l}><div style={{fontSize: 70}}>{v}</div><div style={{fontSize: 26, letterSpacing: 8, color: GOLD, marginTop: 6}}>{l}</div></div>)}</div>
        </AbsoluteFill>
        <Clip file="c" t={t} a={16.5} b={20} from={15.4} z={1.4} rate={0.6} vol={0} />
        <Shot src="p3" t={t} a={19.5} b={23.5} fx={0.5} fy={0.4} z0={1.12} z1={1.0} />
        <Shot src="p4" t={t} a={23} b={26.2} fx={0.55} fy={0.45} z0={1.0} z1={1.25} />
      </AbsoluteFill>
      <Grade /><Flare t={t} cuts={CUTS_C} /><Dust t={t} /><Bars h={330} />
      <Chap t={t} a={1} b={6.5} n="I" text="THE START" /><Chap t={t} a={6.8} b={16.6} n="II" text="THE RUN" /><Chap t={t} a={16.8} b={25.8} n="III" text="THE FINISH" />
      <Sub t={t} a={1.2} b={4.2} text="Sunday. 7 AM. Neustadt." /><Sub t={t} a={4.4} b={6.8} text="Two people. One plan." /><Sub t={t} a={7} b={10.2} text="Don't go out too fast." /><Sub t={t} a={10.4} b={12.6} text="Find the rhythm." />
      <Sub t={t} a={13} b={16.4} text="Same pace. Every one." /><Sub t={t} a={16.8} b={19.6} text="And then, the line." /><Sub t={t} a={19.8} b={23} text="1:55:17" /><Sub t={t} a={23.2} b={25.7} text="Earned. Not given." />
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - ease(t, 0, 1, Easing.linear), ease(t, 25.5, 26.3, Easing.linear))}} />
      <AbsoluteFill style={{opacity: fade(t, 26, 29.1, 0.5), alignItems: 'center', justifyContent: 'center', fontFamily: 'Cinzel', color: '#f6ead6', textAlign: 'center'}}>
        <div style={{fontSize: 150, letterSpacing: 18, lineHeight: 1.1, transform: `scale(${1 + (t - 26) * 0.02})`}}>HER<br />FIRST.</div>
        <div style={{fontSize: 36, letterSpacing: 16, color: GOLD, marginTop: 50}}>HALF MARATHON · 21.1 KM</div><div style={{fontFamily: 'Inter', fontWeight: 300, fontSize: 32, letterSpacing: 10, marginTop: 30}}>@SCHAUBEP</div></AbsoluteFill>
      <Grain f={f} op={0.16} />
      <Sfx at={0.2} name="swell" vol={0.55} /><Sfx at={6.5} name="rise" vol={0.4} /><Sfx at={12.6} name="swell" vol={0.4} /><Sfx at={16.5} name="hit" vol={0.55} /><Sfx at={19.7} name="sparkle" vol={0.4} /><Sfx at={23.2} name="applause" vol={0.35} /><Sfx at={26} name="hit" vol={0.7} />
    </AbsoluteFill>);
};

/* ========== 3) CINEZINE: Kino-Look + Papier-Streifen hinter den Läufern ========== */
const Strip: React.FC<{text: string; top: number; r: number; size: number; pop: number; jx: number; small?: boolean}> = ({text, top, r, size, pop, jx, small}) => (
  <div style={{position: 'absolute', top: top + jx, left: 0, right: 0, textAlign: 'center', transform: `rotate(${r}deg) scale(${0.5 + 0.5 * pop})`, opacity: pop}}>
    <span style={{display: 'inline-block', background: CREAM, color: BLK, padding: small ? '8px 26px' : '0 40px', fontFamily: small ? 'JetBrains Mono' : 'Anton', fontWeight: 800, fontSize: size, letterSpacing: small ? 6 : 2,
      boxShadow: '10px 12px 0 rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>{text}</span></div>);
type Sc = {k: 'cut' | 'clip' | 'end'; ph?: string; from?: number; file?: string; w: string; s: string; r: number};
const SC: Sc[] = [
  {k: 'cut', ph: 'p9', w: '21.1 KM', s: 'SUNDAY · 7 AM', r: -4},
  {k: 'cut', ph: 'p8', w: 'TWO OF US', s: 'NEUSTADT IN HOLSTEIN', r: 3},
  {k: 'clip', file: 'a', from: 5.8, w: 'KM 03', s: '5:28 /KM · STILL SMILING', r: -3},
  {k: 'cut', ph: 'p2', w: '5:26 /KM', s: 'STEADY. NOT FAST.', r: 4},
  {k: 'cut', ph: 'p10', w: 'NO RUSH', s: 'JUST GOOD VIBES', r: -3},
  {k: 'clip', file: 'c', from: 15.4, w: 'THE LINE', s: '1:55:17', r: 3},
  {k: 'cut', ph: 'p3', w: 'FINISHER', s: 'MEDAL. EARNED.', r: -4},
  {k: 'end', ph: 'p4', w: 'HER FIRST.', s: '@SCHAUBEP', r: 2},
];
const SD = 2.5;
const Czscene: React.FC<{S: Sc; i: number}> = ({S, i}) => {
  const f = useCurrentFrame(); const sf = Math.floor(f / 2) * 2; const lt = f / FPS; const j = (k: string) => (random(k + sf + i) - 0.5) * 8;
  const pop = (a: number) => Math.min(1, Math.max(0, (lt - a) / 0.15)); const push = 1 + lt * 0.03;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {S.k === 'clip' ? <OffthreadVideo src={staticFile(`hm/${S.file}.mp4`)} startFrom={Math.round((S.from ?? 0) * FPS)} volume={0.3} playbackRate={S.file === 'c' ? 0.7 : 1}
          style={{width: W, height: H, objectFit: 'cover', transform: 'scale(1.45)', filter: 'brightness(0.85) contrast(1.1)'}} />
        : <Img src={staticFile(`hm/${S.ph}.jpg`)} style={{width: W, height: H, objectFit: 'cover', transform: `scale(${S.k === 'end' ? push : 1.3 * push})`, filter: S.k === 'end' ? 'brightness(0.8)' : 'blur(26px) brightness(0.5) saturate(1.3)'}} />}
      {S.k === 'cut' && <>
        <Strip text={S.w} top={330 + 0} r={S.r} size={Math.min(300, Math.round(920 / (S.w.length * 0.46)))} pop={pop(0)} jx={j('a')} />
        <Img src={staticFile(`hm/cut/${S.ph}.png`)} style={{position: 'absolute', width: W * 1.05, left: -W * 0.025 + j('px'), top: 250 + j('py') + (1 - pop(0.1)) * 120, opacity: pop(0.1), filter: OUT}} /></>}
      {S.k !== 'cut' && <Strip text={S.w} top={S.k === 'end' ? 760 : 300} r={S.r} size={Math.min(S.k === 'end' ? 190 : 260, Math.round(920 / (S.w.length * 0.46)))} pop={pop(0)} jx={j('a')} />}
      <Strip text={S.s} top={1450} r={-S.r / 2} size={40} pop={pop(0.35)} jx={j('b')} small />
      <Sfx at={0} name={i % 2 ? 'pop' : 'shutter'} vol={0.6} />{S.k === 'end' && <Sfx at={0.3} name="applause" vol={0.35} />}
    </AbsoluteFill>);
};
export const HmCineZine: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: 'contrast(1.1) saturate(1.1)'}}>{SC.map((S, i) => <Sequence key={i} from={Math.round(i * SD * FPS)} durationInFrames={Math.round(SD * FPS)}><Czscene S={S} i={i} /></Sequence>)}</AbsoluteFill>
      <Grade /><Flare t={t} cuts={SC.map((_, i) => i * SD)} /><Dust t={t} /><Bars h={200} /><Grain f={f} op={0.18} />
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - ease(t, 0, 0.6, Easing.linear), ease(t, 19.4, 20, Easing.linear))}} />
    </AbsoluteFill>);
};

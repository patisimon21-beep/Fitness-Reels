// Gym-Reel aus EINEM festen Take (public/gym/g.mp4, nicht im Git). Effekte nach den Vorbildern: Glitch-Auftritt, Stack (Klone aus derselben Kameraposition), Zoom-Uebergang, Hand vor der Linse als Schnitt.
import React from 'react';
import {AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

const FPS = 24;
const s = (x: number) => Math.round(x * FPS);
export const GYM_FRAMES = s(17);
const cl = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const V: React.FC<{at: number; dur: number; srcAt: number; rate?: number; z0?: number; z1?: number; ox?: string; blend?: boolean; style?: React.CSSProperties}> = ({at, dur, srcAt, rate = 1, z0 = 1, z1 = 1, ox = '50% 55%', blend, style}) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f >= dur) return null;
  return (
    <Sequence from={at} durationInFrames={dur} layout="none">
      <AbsoluteFill style={{mixBlendMode: blend ? 'lighten' : undefined, ...style}}>
        <OffthreadVideo muted src={staticFile('gym/g.mp4')} startFrom={s(srcAt)} playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z0 + (z1 - z0) * (f / dur)})`, transformOrigin: ox}} />
      </AbsoluteFill>
    </Sequence>
  );
};
// Standbild-Klon aus derselben Kameraposition (Stack-Effekt): helle Person ueber dunklem Raum per "lighten"
const Clone: React.FC<{at: number; until: number; srcAt: number}> = ({at, until, srcAt}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const lf = f - at;
  return (
    <AbsoluteFill style={{mixBlendMode: 'lighten', opacity: lf < 3 ? [0.5, 0.2, 0.9][lf] : 1, transform: lf < 3 ? `translateX(${[30, -18, 6][lf]}px)` : undefined}}>
      <Freeze frame={0}><OffthreadVideo muted src={staticFile('gym/g.mp4')} startFrom={s(srcAt)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Freeze>
    </AbsoluteFill>
  );
};
const rnd = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

export const GymCut: React.FC = () => {
  const f = useCurrentFrame();
  // Zoom-Uebergaenge (rein -> Schnitt -> raus)
  const zooms = [s(8), s(12)];
  let zs = 1, zb = 0;
  for (const z of zooms) {
    if (f >= z - 5 && f < z) { const p = (f - (z - 5)) / 5; zs = 1 + 2.2 * p * p; zb = 14 * p; }
    if (f >= z && f < z + 6) { const p = 1 - (f - z) / 6; zs = 1 + 1.6 * p * p; zb = 12 * p; }
  }
  // Schlag auf dem Takt in der Ruder-Passage
  const beats = [s(6), s(7), s(9), s(10), s(11)];
  const lb = Math.min(...beats.map((b) => (f >= b ? f - b : 999)));
  const punch = 0.07 * Math.exp(-lb / 2.4);
  const g0 = s(2); const gl = f - g0; // Glitch-Auftritt
  const inGlitch = gl >= 0 && gl < 7;
  const split = inGlitch ? 22 * (1 - gl / 7) : lb < 4 ? 12 * Math.exp(-lb / 1.5) : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{`@font-face {font-family: 'Inter'; src: url('${staticFile('Inter.ttf')}');}`}</style>
      <svg width="0" height="0"><filter id="gsplit"><feColorMatrix in="SourceGraphic" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" /><feOffset in="r" dx={-split} result="ro" /><feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" result="gb" /><feOffset in="gb" dx={split} result="gbo" /><feBlend in="ro" in2="gbo" mode="screen" /></filter></svg>
      <AbsoluteFill style={{filter: `brightness(1.22) contrast(1.1) saturate(1.12)${zb ? ` blur(${zb}px)` : ''}${split > 0.5 ? ' url(#gsplit)' : ''}`, transform: `scale(${zs + punch})`, transformOrigin: '50% 58%'}}>
        {/* 0-2 leerer Raum, langsam rein */}
        <V at={0} dur={s(2)} srcAt={10.3} z0={1.0} z1={1.06} />
        {/* 2-5.5 er sitzt da (Glitch-Auftritt), schaut in die Kamera */}
        <V at={s(2)} dur={s(3.5)} srcAt={40.3} z0={1.06} z1={1.1} />
        {/* Glitch: 2 Bilder lang wieder leer + verschobene Streifen */}
        {inGlitch && (gl === 1 || gl === 3) && <V at={g0} dur={7} srcAt={11.0} z0={1.06} z1={1.06} />}
        {inGlitch && [0, 1, 2, 3, 4, 5].map((i) => { const y0 = rnd(i + gl * 7) * 85; const h = 4 + rnd(i * 3 + gl) * 9; return <AbsoluteFill key={i} style={{clipPath: `inset(${y0}% 0 ${Math.max(0, 100 - y0 - h)}% 0)`, transform: `translateX(${(rnd(i * 11 + gl * 3) - 0.5) * 220 * (1 - gl / 7)}px)`}}><V at={g0} dur={7} srcAt={gl % 2 ? 11.0 : 40.3} z0={1.06} z1={1.06} /></AbsoluteFill>; })}
        {/* 4-5.5 Stack: Klone derselben Person im selben Bild */}
        <Clone at={s(4)} until={s(5.5)} srcAt={14.1} />
        <Clone at={s(4.5)} until={s(5.5)} srcAt={16.1} />
        {/* 5.5-6 steht auf, Hand vor die Linse (3x) */}
        <V at={s(5.5)} dur={s(0.5)} srcAt={46.0} rate={3} />
        {/* 6 DROP: Hand weg, neue Position */}
        <V at={s(6)} dur={s(1)} srcAt={50.5} rate={1.5} />
        <V at={s(7)} dur={s(1)} srcAt={52.6} rate={4} />
        {/* 8-12 Rudern: weit / nah im Takt, einmal mit Bewegungsspur */}
        <V at={s(8)} dur={s(1)} srcAt={76.0} />
        <V at={s(9)} dur={s(1)} srcAt={79.0} z0={1.45} z1={1.52} ox="38% 70%" />
        <V at={s(10)} dur={s(1)} srcAt={82.0} />
        <V at={s(10)} dur={s(1)} srcAt={82.0 - 5 / 24} blend style={{opacity: 0.6}} />
        <V at={s(10)} dur={s(1)} srcAt={82.0 - 10 / 24} blend style={{opacity: 0.35}} />
        <V at={s(11)} dur={s(1)} srcAt={85.0} z0={1.6} z1={1.68} ox="36% 62%" />
        {/* 12-14 Satz vorbei, Blick zur Kamera */}
        <V at={s(12)} dur={s(2)} srcAt={105.6} z0={1.0} z1={1.08} ox="55% 45%" />
        {/* 14-16 steht auf, laeuft zur Kamera, verdeckt die Linse */}
        <V at={s(14)} dur={s(2)} srcAt={107.9} rate={1.9} z0={1.08} z1={1.0} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.5) 100%)'}} />
      {/* Blitz auf Drop und Schnitten */}
      <AbsoluteFill style={{background: '#fff', opacity: (f >= s(6) && f < s(6) + 6 ? 0.7 * Math.exp(-(f - s(6)) / 1.5) : 0) + (inGlitch ? 0.25 * (gl % 2) : 0), mixBlendMode: 'screen'}} />
      {/* Titel wie in den Vorbildern: fett + kursiv klein */}
      <AbsoluteFill style={{opacity: Math.min(cl(f, 8, 18), 1 - cl(f, s(1.75), s(2))), alignItems: 'center', justifyContent: 'center', color: '#fff', top: -120}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 230, lineHeight: 1, letterSpacing: -6}}>1</div>
          <div><div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 100, lineHeight: 0.95, letterSpacing: -3}}>Take.<br />No cuts?</div></div>
        </div>
        <div style={{fontFamily: 'Liberation Serif', fontStyle: 'italic', fontSize: 44, marginTop: 10}}>back day, late session</div>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: Math.min(cl(f, s(12.3), s(12.7)), 1 - cl(f, s(13.7), s(14))), alignItems: 'flex-start', justifyContent: 'center', paddingLeft: 90, color: '#fff'}}>
        <div style={{fontFamily: 'Liberation Serif', fontStyle: 'italic', fontSize: 54, textShadow: '0 2px 24px #000'}}>set done.</div>
      </AbsoluteFill>
      {/* Abspann auf Schwarz */}
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - cl(f, 0, 8), cl(f, s(15.8), s(16)))}} />
      <AbsoluteFill style={{opacity: cl(f, s(16.1), s(16.4)), alignItems: 'center', justifyContent: 'center', color: '#fff'}}>
        <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 34, letterSpacing: 6}}>@SCHAUBEP</div>
      </AbsoluteFill>
      <Audio src={staticFile('hm/musik.mp3')} startFrom={300} volume={(fr) => Math.min(cl(fr, 0, 8), 1 - cl(fr, GYM_FRAMES - 24, GYM_FRAMES - 2))} />
    </AbsoluteFill>
  );
};

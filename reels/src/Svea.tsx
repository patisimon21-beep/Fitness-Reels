// Svea TRX: drei Stile aus denselben drei Clips (public/svea, nicht im Git). 24 fps wie das Rohmaterial, keine Zeitlupe (24-fps-Quelle wuerde ruckeln).
import React from 'react';
import {AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

const FPS = 24;
const s = (x: number) => Math.round(x * FPS);
const cl = (f: number, a: number, b: number, e?: (x: number) => number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const FontsS: React.FC = () => <style>{['Anton-Regular', 'Cinzel', 'Inter', 'JetBrainsMono'].map((n) => `@font-face {font-family: '${n.replace('-Regular', '')}'; src: url('${staticFile(n + '.ttf')}');}`).join('\n')}</style>;
const Music: React.FC<{from: number; total: number}> = ({from, total}) => <Audio src={staticFile('hm/musik.mp3')} startFrom={Math.round(from * 30)} volume={(f) => Math.min(cl(f, 0, 6), 1 - cl(f, total - 30, total - 2))} />;
// Ein Clip: laeuft ab srcAt (Sekunden) in Normaltempo, mit weichem Zoom z0->z1
const Clip: React.FC<{src: string; at: number; dur: number; srcAt: number; z0?: number; z1?: number; ox?: string; rate?: number; punch?: boolean; fadeIn?: number; style?: React.CSSProperties}> = ({src, at, dur, srcAt, z0 = 1, z1 = 1.06, ox = '50% 50%', rate = 1, punch, fadeIn = 0, style}) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f >= dur) return null;
  const z = punch ? z0 + 0.13 * Math.exp(-f / 2.6) + (z1 - z0) * (f / dur) : z0 + (z1 - z0) * (f / dur);
  return (
    <Sequence from={at} durationInFrames={dur} layout="none">
      <AbsoluteFill style={{opacity: fadeIn ? cl(f, 0, fadeIn) : 1, ...style}}>
        <OffthreadVideo muted src={staticFile(`svea/${src}.mp4`)} startFrom={s(srcAt)} playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: ox}} />
      </AbsoluteFill>
    </Sequence>
  );
};

// ---------- Stil 1: CINEMA (ruhig, natuerliche Farben, lange Einstellungen, feine Schrift)
export const S1_FRAMES = s(20);
export const SveaCinema: React.FC = () => {
  const f = useCurrentFrame();
  const X = 8; // Ueberblendung in Frames
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <FontsS />
      <AbsoluteFill style={{filter: 'contrast(1.06) saturate(1.05)'}}>
        <Clip src="a" at={0} dur={s(4) + X} srcAt={0.2} z0={1.0} z1={1.07} ox="30% 35%" />
        <Clip src="b" at={s(4)} dur={s(4) + X} srcAt={0.6} z0={1.07} z1={1.0} fadeIn={X} ox="50% 40%" style={{filter: 'brightness(1.35)'}} />
        <Clip src="a" at={s(8)} dur={s(4) + X} srcAt={9.2} z0={1.0} z1={1.07} fadeIn={X} ox="50% 60%" />
        <Clip src="c" at={s(12)} dur={s(4)} srcAt={8.0} z0={1.07} z1={1.0} fadeIn={X} ox="50% 40%" />
        <Clip src="c" at={s(16)} dur={s(4)} srcAt={12.0} z0={1.0} z1={1.05} ox="50% 50%" />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.45) 100%)'}} />
      {/* Titel */}
      <AbsoluteFill style={{opacity: Math.min(cl(f, s(0.6), s(1.6)), 1 - cl(f, s(3.2), s(3.9))), alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 420, color: '#fff'}}>
        <div style={{fontFamily: 'Cinzel', fontSize: 132, letterSpacing: 34, marginRight: -34, transform: `translateY(${(1 - cl(f, s(0.6), s(1.8), Easing.out(Easing.cubic))) * 30}px)`}}>SVEA</div>
        <div style={{width: 120 * cl(f, s(1.0), s(2.0), Easing.out(Easing.cubic)), height: 2, background: '#ff3d8b', margin: '18px 0 22px'}} />
        <div style={{fontFamily: 'Inter', fontWeight: 300, fontSize: 30, letterSpacing: 14, marginRight: -14}}>TRX SESSION</div>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: Math.min(cl(f, s(17.6), s(18.4)), 1 - cl(f, s(19.3), s(19.9))), alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 250, color: '#fff'}}>
        <div style={{fontFamily: 'Inter', fontWeight: 300, fontSize: 34, letterSpacing: 16, marginRight: -16, textShadow: '0 2px 20px rgba(0,0,0,0.9)'}}>UPSIDE DOWN</div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - cl(f, 0, s(0.8)), cl(f, s(19.3), s(20)))}} />
      <Music from={0} total={S1_FRAMES} />
    </AbsoluteFill>
  );
};

// ---------- Stil 2: BEAT (schnelle Schnitte auf den Takt, Zoom-Schlaege, Farbversatz, grosse Woerter)
export const S2_FRAMES = s(16);
type Cut = {src: string; at: number; srcAt: number; rate?: number; ox?: string; word?: string};
const B: Cut[] = [
  {src: 'a', at: 0, srcAt: 0.3, ox: '30% 35%'}, {src: 'a', at: 2, srcAt: 6.2}, {src: 'b', at: 4, srcAt: 1.6, rate: 1.5}, {src: 'c', at: 4.5, srcAt: 1.0, rate: 1.5}, {src: 'a', at: 5, srcAt: 10.0, rate: 1.5}, {src: 'c', at: 5.5, srcAt: 9.0, rate: 1.5},
  {src: 'c', at: 6, srcAt: 2.2, word: 'CORE'}, {src: 'a', at: 7, srcAt: 11.8}, {src: 'b', at: 7.5, srcAt: 2.6}, {src: 'a', at: 8, srcAt: 16.6, word: 'CONTROL'}, {src: 'c', at: 9, srcAt: 9.4}, {src: 'b', at: 9.5, srcAt: 3.6},
  {src: 'a', at: 10, srcAt: 18.2, word: 'BALANCE'}, {src: 'c', at: 11, srcAt: 10.6}, {src: 'a', at: 11.5, srcAt: 12.6},
  {src: 'c', at: 12, srcAt: 12.1, ox: '50% 45%'},
];
export const SveaBeat: React.FC = () => {
  const f = useCurrentFrame();
  const cur = [...B].reverse().find((c) => f >= s(c.at))!;
  const lf = f - s(cur.at);
  const hard = cur.at >= 4; // ab hier Effekte auf jedem Schnitt
  const big = cur.at === 6 || cur.at === 12;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <FontsS />
      <svg width="0" height="0"><filter id="rgbsplit"><feColorMatrix in="SourceGraphic" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" /><feOffset in="r" dx={-(big ? 26 : 14) * Math.exp(-lf / 2)} result="ro" /><feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" result="gb" /><feOffset in="gb" dx={(big ? 26 : 14) * Math.exp(-lf / 2)} result="gbo" /><feBlend in="ro" in2="gbo" mode="screen" /></filter></svg>
      <AbsoluteFill style={{filter: `contrast(1.12) saturate(1.18)${hard && lf < 5 ? ' url(#rgbsplit)' : ''}`, transform: hard && lf < 3 ? `translateX(${(lf === 0 ? 46 : lf === 1 ? -22 : 8) * (cur.at % 1 ? -1 : 1)}px)` : undefined}}>
        {B.map((c, i) => { const end = i + 1 < B.length ? B[i + 1].at : 16; return <Clip key={i} src={c.src} at={s(c.at)} dur={s(end - c.at)} srcAt={c.srcAt} rate={c.rate ?? 1} punch={c.at >= 4} z0={c.at >= 4 ? 1.03 : 1} z1={c.at >= 4 ? 1.07 : 1.08} ox={c.ox ?? '50% 50%'} style={c.src === 'b' ? {filter: 'brightness(1.4)'} : undefined} />; })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,0.55) 100%)'}} />
      {/* Blitz auf dem Schnitt */}
      {hard && <AbsoluteFill style={{background: big ? '#fff' : '#ff3d8b', opacity: (big ? 0.85 : 0.28) * Math.exp(-lf / 1.3), mixBlendMode: 'screen'}} />}
      {/* Intro klein */}
      <AbsoluteFill style={{opacity: Math.min(cl(f, 6, 14), 1 - cl(f, s(3.6), s(4))), justifyContent: 'flex-end', padding: '0 70px 330px', color: '#fff'}}>
        <div style={{fontFamily: 'Anton', fontSize: 150, lineHeight: 1}}>SVEA</div>
        <div style={{fontFamily: 'JetBrainsMono', fontSize: 30, letterSpacing: 6, color: '#ff3d8b'}}>TRX / PIKE TO HANDSTAND</div>
      </AbsoluteFill>
      {/* Woerter auf dem Takt */}
      {cur.word && lf < s(1) && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: 560}}>
        <div style={{fontFamily: 'Anton', fontSize: cur.word.length > 6 ? 250 : 330, color: lf % 6 < 3 && lf > 12 ? 'transparent' : '#fff', WebkitTextStroke: '4px #fff', transform: `scale(${1 + 0.5 * Math.exp(-lf / 1.6)})`, opacity: 1 - cl(lf, s(0.8), s(1)), letterSpacing: 4}}>{cur.word}</div>
      </AbsoluteFill>}
      {/* Finale */}
      {f >= s(13.5) && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 300}}>
        {['UPSIDE', 'DOWN'].map((w, i) => { const a = s(13.5 + i * 0.5); return f >= a ? <div key={w} style={{fontFamily: 'Anton', fontSize: 240, lineHeight: 0.95, color: i ? '#ff3d8b' : '#fff', transform: `scale(${1 + 0.6 * Math.exp(-(f - a) / 1.6)})`, textShadow: '0 8px 40px rgba(0,0,0,0.8)'}}>{w}</div> : null; })}
      </AbsoluteFill>}
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - cl(f, 0, 6), cl(f, s(15.5), s(16)))}} />
      <Music from={10} total={S2_FRAMES} />
    </AbsoluteFill>
  );
};

// ---------- Stil 3: NOIR (Schwarz-Weiss, nur das Pink bleibt; Rahmen, Kamera-Daten, dreigeteiltes Bild)
export const S3_FRAMES = s(14);
const Band: React.FC<{src: string; at: number; srcAt: number; row: number; y: number; z?: number}> = ({src, at, srcAt, row, y, z = 1}) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const inn = cl(f, 0, 7, Easing.out(Easing.cubic));
  return (
    <div style={{position: 'absolute', left: 0, top: 44 + row * 614, width: 1080, height: 604, overflow: 'hidden', clipPath: `inset(0 ${(1 - inn) * 100}% 0 0)`}}>
      <Sequence from={at} layout="none"><OffthreadVideo muted src={staticFile(`svea/${src}_bw.mp4`)} startFrom={s(srcAt)} style={{position: 'absolute', left: 0, top: -y * z, width: 1080 * z, height: 1920 * z, marginLeft: -(z - 1) * 540, transform: `scale(${1 + 0.04 * (f / s(4))})`}} /></Sequence>
    </div>
  );
};
export const SveaNoir: React.FC = () => {
  const f = useCurrentFrame();
  const tc = (n: number) => String(Math.floor(n)).padStart(2, '0');
  const cutsN = [s(2), s(6), s(8), s(10)];
  const lf = Math.min(...cutsN.map((c) => (f >= c ? f - c : 999)));
  const mono: React.CSSProperties = {fontFamily: 'JetBrainsMono', fontSize: 26, letterSpacing: 3, color: '#fff'};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <FontsS />
      <Clip src="c_bw" at={0} dur={s(2)} srcAt={14.4} z0={1.1} z1={1.0} />
      {f >= s(2) && f < s(6) && <AbsoluteFill style={{background: '#000'}}>
        <Band src="c" at={s(2)} srcAt={8.6} row={0} y={470} />
        <Band src="a" at={s(2.5)} srcAt={16.4} row={1} y={1090} />
        <Band src="b" at={s(3)} srcAt={1.8} row={2} y={330} />
      </AbsoluteFill>}
      <Clip src="a_bw" at={s(6)} dur={s(2)} srcAt={9.6} punch z0={1.02} z1={1.06} ox="50% 60%" />
      <Clip src="c_bw" at={s(8)} dur={s(2)} srcAt={9.8} punch z0={1.02} z1={1.06} ox="50% 40%" />
      <Clip src="c_bw" at={s(10)} dur={s(4)} srcAt={12.1} punch z0={1.0} z1={1.06} />
      <AbsoluteFill style={{background: '#fff', opacity: 0.5 * Math.exp(-lf / 1.4)}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,0.5) 100%)'}} />
      {/* Rahmen + Kamera-Daten */}
      <div style={{position: 'absolute', inset: 34, border: '2px solid rgba(255,255,255,0.85)'}} />
      <div style={{position: 'absolute', left: 64, top: 64, ...mono}}><span style={{color: '#ff3d8b', opacity: f % 24 < 14 ? 1 : 0.15}}>●</span> REC</div>
      <div style={{position: 'absolute', right: 64, top: 64, ...mono}}>00:00:{tc(f / FPS)}:{tc(f % FPS)}</div>
      <div style={{position: 'absolute', left: 64, bottom: 64, ...mono}}>TRX — PIKE TO HANDSTAND</div>
      <div style={{position: 'absolute', right: 64, bottom: 64, ...mono}}>24 FPS</div>
      {f < s(2) && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: 420, opacity: cl(f, 6, 14)}}><div style={{fontFamily: 'Anton', fontSize: 110, color: '#fff', letterSpacing: 6, textShadow: '0 6px 30px #000'}}>HOW IT ENDS<span style={{color: '#ff3d8b'}}>.</span></div></AbsoluteFill>}
      {f >= s(6) && f < s(8) && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', top: 250, opacity: cl(f, s(6) + 4, s(6) + 10)}}><div style={{fontFamily: 'Anton', fontSize: 110, color: '#fff', letterSpacing: 6, textShadow: '0 6px 30px #000'}}>HOW IT STARTS<span style={{color: '#ff3d8b'}}>.</span></div></AbsoluteFill>}
      {f >= s(12) && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 330, opacity: cl(f, s(12), s(12.5))}}>
        <div style={{fontFamily: 'Anton', fontSize: 250, lineHeight: 1, color: '#fff', letterSpacing: 10, textShadow: '0 8px 40px #000'}}>SVEA<span style={{color: '#ff3d8b'}}>.</span></div>
      </AbsoluteFill>}
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - cl(f, 0, 5), cl(f, s(13.5), s(14)))}} />
      <Music from={14} total={S3_FRAMES} />
    </AbsoluteFill>
  );
};

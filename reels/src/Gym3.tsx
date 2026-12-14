// Drei 10-Sekunden-Reels aus dem einen festen Gym-Take (public/gym/g.mp4, nicht im Git). Nur die Ruder-Passage, kein Blick in die Kamera.
// Zug-Hoehepunkte (Faust am Koerper), per Helligkeitsmessung aus dem Rohmaterial bestimmt:
import React from 'react';
import {AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

const FPS = 24;
const P = [76.58, 78.83, 81.25, 83.67, 86.0, 88.08, 90.08, 92.33];
export const G3_FRAMES = 240;
const cl = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const GRADE = 'brightness(1.22) contrast(1.1) saturate(1.12)';
const Fonts3: React.FC = () => <style>{`@font-face {font-family: 'Inter'; src: url('${staticFile('Inter.ttf')}');} @font-face {font-family: 'Anton'; src: url('${staticFile('Anton-Regular.ttf')}');} @font-face {font-family: 'JetBrainsMono'; src: url('${staticFile('JetBrainsMono.ttf')}');}`}</style>;
const Music: React.FC<{sec: number}> = ({sec}) => <Audio src={staticFile('hm/musik.mp3')} startFrom={Math.round(sec * FPS)} volume={(fr) => Math.min(cl(fr, 0, 5), 1 - cl(fr, G3_FRAMES - 18, G3_FRAMES - 1))} />;
const V: React.FC<{at: number; dur: number; srcAt: number; rate?: number; z0?: number; z1?: number; ox?: string; flip?: boolean}> = ({at, dur, srcAt, rate = 1, z0 = 1, z1, ox = '45% 62%', flip}) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f >= dur) return null;
  const z = z0 + ((z1 ?? z0) - z0) * (f / dur);
  return (
    <Sequence from={at} durationInFrames={dur} layout="none">
      <AbsoluteFill style={{transform: flip ? 'scaleX(-1)' : undefined}}>
        <OffthreadVideo muted src={staticFile('gym/g.mp4')} startFrom={Math.round(srcAt * FPS)} playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: ox}} />
      </AbsoluteFill>
    </Sequence>
  );
};
// Eine Wiederholung in 24 Bildern: Vorlauf schnell, der Zug in Echtzeit, Hoehepunkt genau am Ende (= auf dem Takt)
const Rep: React.FC<{at: number; p: number; z?: number; flip?: boolean}> = ({at, p, z = 1, flip}) => <>
  <V at={at} dur={12} srcAt={p - 1.6} rate={2.2} z0={z} flip={flip} />
  <V at={at + 12} dur={12} srcAt={p - 0.5} z0={z} z1={z + 0.04} flip={flip} />
</>;
const Split: React.FC<{px: number}> = ({px}) => <svg width="0" height="0"><filter id="g3split"><feColorMatrix in="SourceGraphic" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" /><feOffset in="r" dx={-px} result="ro" /><feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" result="gb" /><feOffset in="gb" dx={px} result="gbo" /><feBlend in="ro" in2="gbo" mode="screen" /></filter></svg>;

// ---------- A: REPS (jeder Zug auf dem Takt, Zaehler laeuft mit)
export const GymReps: React.FC = () => {
  const f = useCurrentFrame();
  const peaks = P.map((_, i) => 48 + i * 24);
  const count = peaks.filter((p) => f >= p).length;
  const lp = Math.min(...peaks.map((p) => (f >= p ? f - p : 999)));
  const zs = [1, 1.3, 1, 1.45, 1.1, 1.3, 1, 1.5];
  const split = lp < 5 ? 16 * Math.exp(-lp / 1.5) : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fonts3 /><Split px={split} />
      <AbsoluteFill style={{filter: `${GRADE}${split > 0.5 ? ' url(#g3split)' : ''}`, transform: `scale(${1 + 0.09 * Math.exp(-lp / 2.5)}) translateY(${lp < 4 ? [14, -8, 4, 0][lp] : 0}px)`, transformOrigin: '30% 68%'}}>
        <V at={0} dur={24} srcAt={50.6} rate={1.5} ox="50% 50%" />
        {P.map((p, i) => <Rep key={i} at={24 + i * 24} p={p} z={zs[i]} />)}
        <V at={216} dur={24} srcAt={P[7]} z0={1.5} z1={1.56} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.5) 100%)'}} />
      <AbsoluteFill style={{background: '#fff', opacity: 0.4 * Math.exp(-lp / 1.2), mixBlendMode: 'screen'}} />
      {/* Zaehler */}
      <div style={{position: 'absolute', left: 64, top: 250, color: '#fff'}}>
        <div style={{fontFamily: 'JetBrainsMono', fontSize: 30, letterSpacing: 6, color: '#ff3b30'}}>SEATED ROW / REP</div>
        <div style={{fontFamily: 'Anton', fontSize: 240, lineHeight: 1.05, transform: `scale(${1 + 0.35 * Math.exp(-lp / 2)})`, transformOrigin: '0% 50%', textShadow: '0 6px 40px rgba(0,0,0,0.9)'}}>{String(count).padStart(2, '0')}<span style={{fontSize: 80, color: 'rgba(255,255,255,0.55)'}}>/08</span></div>
      </div>
      <div style={{position: 'absolute', left: 64, right: 64, bottom: 360, display: 'flex', gap: 10}}>
        {peaks.map((p, i) => <div key={i} style={{flex: 1, height: 10, background: f >= p ? '#ff3b30' : 'rgba(255,255,255,0.25)'}} />)}
      </div>
      {f >= 222 && <AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center'}}><div style={{fontFamily: 'Anton', fontSize: 260, color: '#fff', transform: `scale(${1 + 0.4 * Math.exp(-(f - 222) / 2)})`}}>DONE<span style={{color: '#ff3b30'}}>.</span></div></AbsoluteFill>}
      <AbsoluteFill style={{background: '#000', opacity: 1 - cl(f, 0, 5)}} />
      <Music sec={15} />
    </AbsoluteFill>
  );
};

// ---------- B: MOOD (ruhig, Echtzeit, Kinobalken, drei kurze Zeilen)
export const GymMood: React.FC = () => {
  const f = useCurrentFrame();
  const bar = 170 * cl(f, 20, 44);
  const line = (txt: string, a: number, b: number) => <AbsoluteFill style={{opacity: Math.min(cl(f, a, a + 10), 1 - cl(f, b - 8, b)), alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 420, color: '#fff'}}><div style={{fontFamily: 'Liberation Serif', fontStyle: 'italic', fontSize: 64, textShadow: '0 2px 30px #000', transform: `translateY(${(1 - cl(f, a, a + 14)) * 14}px)`}}>{txt}</div></AbsoluteFill>;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fonts3 />
      <AbsoluteFill style={{filter: 'brightness(1.18) contrast(1.12) saturate(1.05) sepia(0.12)'}}>
        <V at={0} dur={20} srcAt={50.7} rate={1.2} ox="50% 50%" />
        <V at={20} dur={90} srcAt={79.9} z0={1.0} z1={1.07} />
        <V at={110} dur={56} srcAt={79.9 + 90 / 24} z0={1.3} z1={1.36} ox="30% 62%" />
        <V at={166} dur={50} srcAt={79.9 + 146 / 24} z0={1.5} z1={1.56} ox="30% 60%" />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 55%, transparent 45%, rgba(0,0,0,0.6) 100%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: bar, background: '#000'}} /><div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: bar, background: '#000'}} />
      {line('late session.', 30, 96)}{line('nobody’s watching.', 112, 160)}{line('pull anyway.', 168, 214)}
      {f >= 216 && <AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center', color: '#fff'}}><div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 34, letterSpacing: 8, opacity: cl(f, 220, 228)}}>@SCHAUBEP</div></AbsoluteFill>}
      <AbsoluteFill style={{background: '#000', opacity: 1 - cl(f, 0, 8)}} />
      <Music sec={0} />
    </AbsoluteFill>
  );
};

// ---------- C: STRIP (Schwarz-Weiss, drei Bildstreifen, Spiegel-Schnitte, Standbild als Fotokarte)
const Band: React.FC<{row: number; at: number; srcAt: number; y: number; z?: number; label: string}> = ({row, at, srcAt, y, z = 1, label}) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const inn = cl(f, 0, 6);
  return (
    <div style={{position: 'absolute', left: 0, top: 56 + row * 606, width: 1080, height: 592, overflow: 'hidden', clipPath: `inset(0 ${(1 - inn) * 100}% 0 0)`}}>
      <Sequence from={at} layout="none"><OffthreadVideo muted src={staticFile('gym/g.mp4')} startFrom={Math.round(srcAt * FPS)} style={{position: 'absolute', left: 0, top: -y * z, width: 1080 * z, height: 1920 * z}} /></Sequence>
      <div style={{position: 'absolute', left: 24, top: 18, fontFamily: 'JetBrainsMono', fontSize: 24, letterSpacing: 4, color: '#fff'}}>{label}</div>
    </div>
  );
};
export const GymStrip: React.FC = () => {
  const f = useCurrentFrame();
  const BW = 'grayscale(1) contrast(1.2) brightness(1.65)';
  let zs = 1, zb = 0;
  if (f >= 91 && f < 96) { const p = (f - 91) / 5; zs = 1 + 2.2 * p * p; zb = 14 * p; }
  if (f >= 96 && f < 102) { const p = 1 - (f - 96) / 6; zs = 1 + 1.6 * p * p; zb = 12 * p; }
  const peaks = [120, 144, 168, 192];
  const lp = Math.min(...peaks.map((p) => (f >= p ? f - p : 999)));
  const card = cl(f, 194, 206);
  return (
    <AbsoluteFill style={{background: '#0a0a0a'}}>
      <Fonts3 />
      {f < 96 && <AbsoluteFill style={{filter: `${BW}${zb ? ` blur(${zb}px)` : ''}`, transform: `scale(${zs})`}}>
        <Band row={0} at={0} srcAt={75.3} y={740} label="01 / HEAD" />
        <Band row={1} at={12} srcAt={75.3 + 6 / 24} y={1160} label="02 / PULL" />
        <Band row={2} at={24} srcAt={75.3 + 12 / 24} y={1180} z={1.5} label="03 / GRIP" />
      </AbsoluteFill>}
      {f >= 96 && f < 192 && <AbsoluteFill style={{filter: `${BW}${zb ? ` blur(${zb}px)` : ''}`, transform: `scale(${zs + 0.09 * Math.exp(-lp / 2.5)})`, transformOrigin: '50% 65%'}}>
        <Rep at={96} p={P[2]} z={1} /><Rep at={120} p={P[3]} z={1.35} flip /><Rep at={144} p={P[4]} z={1} /><Rep at={168} p={P[5]} z={1.4} flip />
      </AbsoluteFill>}
      {f >= 192 && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: 1080, height: 1920, transform: `translateY(${-150 * card}px) scale(${1 - 0.36 * card}) rotate(${-4 * card}deg)`, border: `${22 * card}px solid #fff`, boxSizing: 'border-box', boxShadow: `0 40px 120px rgba(0,0,0,${0.8 * card})`, overflow: 'hidden', position: 'relative', filter: BW}}>
          <Freeze frame={0}><OffthreadVideo muted src={staticFile('gym/g.mp4')} startFrom={Math.round(P[5] * FPS)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.3)', transformOrigin: '90% 70%'}} /></Freeze>
        </div>
      </AbsoluteFill>}
      {f >= 204 && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 330, opacity: cl(f, 204, 212)}}>
        <div style={{fontFamily: 'Anton', fontSize: 150, color: '#fff', letterSpacing: 4, lineHeight: 1}}>BACK DAY<span style={{color: '#ff3b30'}}>.</span></div>
        <div style={{fontFamily: 'JetBrainsMono', fontSize: 28, letterSpacing: 6, color: 'rgba(255,255,255,0.7)', marginTop: 12}}>@SCHAUBEP</div>
      </AbsoluteFill>}
      <AbsoluteFill style={{background: '#fff', opacity: (f >= 192 ? 0.9 * Math.exp(-(f - 192) / 1.6) : 0) + (f >= 96 && f < 192 ? 0.35 * Math.exp(-lp / 1.2) : 0) + (f < 6 ? 0.6 * Math.exp(-f / 1.5) : 0)}} />
      <Music sec={16} />
    </AbsoluteFill>
  );
};

// ---------- D: CLEAN (kein Text, keine Effekte, keine Musik: Echtzeit, harte Schnitte genau auf den Zuegen)
export const GymClean: React.FC = () => {
  const f = useCurrentFrame();
  const S = 75.6; // Start im Rohmaterial
  const cuts = [18, ...P.slice(0, 4).map((p) => 18 + Math.round((p - S) * FPS)), G3_FRAMES];
  const zs = [1, 1.35, 1.12, 1.5, 1];
  return (
    <AbsoluteFill style={{background: '#000', filter: GRADE}}>
      <V at={0} dur={18} srcAt={50.7} rate={1.2} ox="50% 50%" />
      {zs.map((z, i) => <V key={i} at={cuts[i]} dur={cuts[i + 1] - cuts[i]} srcAt={S + (cuts[i] - 18) / FPS} z0={z} z1={z + 0.05} />)}
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - cl(f, 0, 5), cl(f, G3_FRAMES - 8, G3_FRAMES - 1))}} />
    </AbsoluteFill>
  );
};

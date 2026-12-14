// Halbmarathon-Reel "Pop"-Look: Blau + Neon-Lime + Weiß, riesige Schrift HINTER den Läufern (KI-Freisteller), Action-Schnitt.
// Medien in public/hm (nicht im Git): p*.jpg, cut/p*.png (Freisteller), cutA/s_###.png + c_###.png (Clip A), a.mp4, c.mp4
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, Easing,
  staticFile, useCurrentFrame, random} from 'remotion';
import data from './hmData.json';

export const POP_FRAMES = 900; // 30 s
const FPS = 30, W = 1080, H = 1920;
const BLUE = '#1646ff', LIME = '#c8ff2e', INK = '#0b0b10', WHITE = '#ffffff';

const fontHandle = typeof document !== 'undefined' ? delayRender('fonts') : 0;
if (typeof document !== 'undefined') {
  Promise.all([['Anton', 'Anton-Regular.ttf', '400'], ['Inter', 'Inter.ttf', '100 900'], ['JetBrains Mono', 'JetBrainsMono.ttf', '100 800']].map(
    ([f, file, w]) => new FontFace(f, `url('${staticFile(file)}')`, {weight: w}).load().then((ff) => document.fonts.add(ff))))
    .then(() => continueRender(fontHandle));
}
const ease = (t: number, a: number, b: number, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const stomp = (t: number, a: number) => { const x = t - a; return x < 0 ? 0 : x > 0.5 ? 1 : 1 + Math.sin(Math.min(1, x / 0.5) * Math.PI * 2.2) * 0.12 * Math.exp(-x * 7) * 3 - 0 + (x < 0.12 ? (x / 0.12 - 1) * 0.9 : 0); };
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

// Zeitplan (s), Raster 0,5 s
const T = {hook: 0, clipA: 3, collage: 7, data: 11, finish: 15, ba: 19, stats: 23, end: 27, total: 30};
const CUTS = [T.clipA, T.collage, T.data, T.finish, T.ba, T.stats, T.end];

const DIM: Record<string, [number, number]> = {p1: [1449, 2576], p2: [1536, 2048], p3: [1536, 2048], p4: [1536, 2048], p8: [1536, 2048], p9: [1536, 2048], p10: [1536, 2048], clip: [720, 1280]};
// Cover-Layout: Bild füllt 1080x1920, Fokus (fx,fy), zusätzlicher Zoom z um den Fokuspunkt
const cover = (k: string, fx: number, fy: number, z: number): React.CSSProperties => {
  const [iw, ih] = DIM[k]; const s = Math.max(W / iw, H / ih); const w = iw * s, h = ih * s;
  const left = -(w - W) * fx, top = -(h - H) * fy;
  return {position: 'absolute', width: w, height: h, left, top, transformOrigin: `${fx * W + (left * 0)}px ${fy * H}px`,
    transform: `scale(${z})`};
};
const OUTLINE = 'drop-shadow(8px 0 0 #fff) drop-shadow(-8px 0 0 #fff) drop-shadow(0 8px 0 #fff) drop-shadow(0 -8px 0 #fff)';

// Riesige Anton-Schrift
const Big: React.FC<{lines: string[]; t: number; at: number; size?: number; top?: number; color?: string; stroke?: string; rot?: number; gap?: number; style?: React.CSSProperties}> =
  ({lines, t, at, size = 380, top = 300, color = LIME, stroke, rot = 0, gap = 0.1, style}) => (
  <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontFamily: 'Anton', fontSize: size, lineHeight: 0.92, letterSpacing: 2,
    transform: `rotate(${rot}deg)`, ...style}}>
    {lines.map((l, i) => { const p = ease(t, at + i * gap, at + i * gap + 0.35, Easing.out(Easing.back(1.8)));
      return <div key={i} style={{color: stroke ? 'transparent' : color, WebkitTextStroke: stroke ? `6px ${stroke}` : undefined,
        transform: `scale(${0.4 + 0.6 * p}) translateY(${(1 - p) * 200}px)`, opacity: Math.min(1, p * 2)}}>{l}</div>; })}
  </div>);
const Tag: React.FC<{t: number; at: number; text: string; style?: React.CSSProperties; bg?: string; color?: string; rot?: number}> = ({t, at, text, style, bg = WHITE, color = INK, rot = -4}) => {
  const p = ease(t, at, at + 0.35, Easing.out(Easing.back(2)));
  return <div style={{position: 'absolute', padding: '10px 26px', background: bg, color, fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 40, letterSpacing: 3,
    borderRadius: 12, transform: `rotate(${rot}deg) scale(${p})`, boxShadow: `6px 6px 0 ${INK}`, ...style}}>{text}</div>;
};
// Sonnenstrahlen + Speedlines
const Rays: React.FC<{t: number; color?: string; op?: number}> = ({t, color = '#ffffff', op = 0.12}) => (
  <AbsoluteFill style={{background: `repeating-conic-gradient(from ${t * 12}deg at 50% 45%, ${color} 0deg 6deg, transparent 6deg 18deg)`, opacity: op}} />);
const Confetti: React.FC<{t: number; at: number; n?: number}> = ({t, at, n = 70}) => {
  if (t < at) return null; const lt = t - at;
  return <AbsoluteFill>{Array.from({length: n}).map((_, i) => {
    const x = random('cx' + i) * W, sp = 500 + random('cs' + i) * 700, rot = random('cr' + i) * 720, s = 14 + random('cz' + i) * 22;
    const y = -100 + lt * sp * 0.8 - random('cy' + i) * 300; if (y > H + 50) return null;
    const c = [LIME, WHITE, BLUE, '#ffdd00'][i % 4];
    return <div key={i} style={{position: 'absolute', left: x + Math.sin(lt * 4 + i) * 40, top: y, width: s, height: s * 0.5, background: c, transform: `rotate(${rot + lt * 400}deg)`}} />; })}</AbsoluteFill>;
};
// RGB-Split-Wackler für den Beginn jedes Schnitts
const Glitch: React.FC<{t: number; at: number; children: React.ReactNode}> = ({t, at, children}) => {
  const x = t >= at && t < at + 0.3 ? 16 * (1 - (t - at) / 0.3) : 0;
  return <AbsoluteFill style={{filter: x ? `drop-shadow(${x}px 0 0 rgba(0,255,255,0.8)) drop-shadow(${-x}px 0 0 rgba(255,0,120,0.8))` : undefined}}>{children}</AbsoluteFill>;
};

// Szene "Text hinter Person": Basis (Foto/Clip), riesiger Text, Freisteller davor
const Behind: React.FC<{t: number; at: number; dur: number; photo: string; fx: number; fy: number; z0: number; z1: number; bg?: string; tint?: string;
  children: React.ReactNode; over?: React.ReactNode; sticker?: boolean}> = ({t, at, dur, photo, fx, fy, z0, z1, bg, tint = 'rgba(22,70,255,0.45)', children, over, sticker}) => {
  const lt = t - at; const z = interpolate(lt, [0, dur], [z0, z1], {extrapolateRight: 'clamp'});
  const tilt = interpolate(lt, [0, dur], [-1.2, 1.2], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: bg ?? BLUE}}>
      {bg ? <AbsoluteFill><Rays t={t} op={0.18} /></AbsoluteFill> :
        <AbsoluteFill style={{transform: `rotate(${tilt}deg)`}}><Img src={staticFile(`hm/${photo}.jpg`)} style={{...cover(photo, fx, fy, z), filter: 'saturate(1.25) contrast(1.15)'}} />
          <AbsoluteFill style={{background: tint, mixBlendMode: 'multiply'}} /></AbsoluteFill>}
      {children}
      <AbsoluteFill style={{transform: `rotate(${tilt}deg)`}}>
        <Img src={staticFile(`hm/cut/${photo}.png`)} style={{...cover(photo, fx, fy, z), filter: sticker ? `${OUTLINE} drop-shadow(0 20px 30px rgba(0,0,0,0.4))` : 'saturate(1.2) contrast(1.1)'}} />
      </AbsoluteFill>
      {over}
    </AbsoluteFill>);
};

// Route + Pace
const route = data.route as [number, number][];
const BOX = 900;
const pathD = (pts: [number, number][], box: number, ox: number, oy: number) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(ox + x * box).toFixed(1)},${(oy + y * box).toFixed(1)}`).join(' ');
const DataScene: React.FC<{t: number}> = ({t}) => {
  const lt = t - T.data; const p = ease(lt, 0.2, 1.8, Easing.inOut(Easing.cubic));
  const sp = (data.splits as number[]).map((m) => m * 60);
  const lo = 4.6 * 60, hi = 6.0 * 60; const base = 1560, maxH = 560, bw = 34, gap = 11, left = 54;
  const km = (data.km * p).toFixed(1);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Rays t={t} color={BLUE} op={0.35} />
      <div style={{position: 'absolute', top: 160, left: 0, right: 0, textAlign: 'center', fontFamily: 'Anton', fontSize: 300, lineHeight: 1, color: 'transparent', WebkitTextStroke: `5px ${LIME}`}}>{km}</div>
      <div style={{position: 'absolute', top: 440, left: 0, right: 0, textAlign: 'center', fontFamily: 'Anton', fontSize: 120, color: WHITE, letterSpacing: 8}}>KILOMETER</div>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><filter id="g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        <path d={pathD(route, BOX, 90, 650)} fill="none" stroke={LIME} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" filter="url(#g)" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
      {sp.map((s, i) => { const pp = ease(lt, 1.6 + i * 0.07, 1.6 + i * 0.07 + 0.3, Easing.out(Easing.back(1.6)));
        const bounce = 1 + 0.06 * Math.sin((t * 2 * Math.PI) / 0.5 + i * 0.5);
        const h = Math.max(30, ((hi - s) / (hi - lo)) * maxH) * pp * bounce;
        return <div key={i} style={{position: 'absolute', left: left + i * (bw + gap), top: base - h, width: bw, height: h, borderRadius: 9, background: i % 2 ? LIME : WHITE}} />; })}
      <Tag t={t} at={T.data + 1.7} text="SAME PACE. EVERY KM." style={{left: 80, top: 1640}} bg={LIME} rot={-3} />
    </AbsoluteFill>);
};

const Sfx: React.FC<{at: number; name: string; vol?: number}> = ({at, name, vol = 0.5}) => (
  <Sequence from={Math.round(at * FPS)} layout="none"><Audio src={staticFile(`sfx/${name}.ogg`)} volume={vol} /></Sequence>);

const COLL: [string, number, number, number, string, string, string, string][] = [
  // foto, fx, fy, zoom, Wort, Hintergrund, Textfarbe, Rotation
  ['p1', 0.4, 0.4, 1.7, 'SMILE', LIME, INK, '-4'], ['p2', 0.55, 0.4, 1.5, 'WAVE', BLUE, LIME, '3'], ['p10', 0.4, 0.36, 1.35, 'LAUGH', WHITE, BLUE, '-3'],
  ['p4', 0.45, 0.38, 1.7, 'PUSH', INK, LIME, '4'], ['p8', 0.42, 0.3, 1.45, 'FLY', LIME, BLUE, '-5'], ['p1', 0.4, 0.4, 1.9, 'SWEAT', BLUE, WHITE, '3'],
  ['p2', 0.55, 0.4, 1.7, 'REPEAT', INK, WHITE, '-3'], ['p10', 0.4, 0.36, 1.5, 'WIN', LIME, INK, '4'],
];

export const HmPop: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS; const rng = (a: number, b: number) => t >= a && t < b;
  const frameA = Math.min(120, Math.max(1, Math.floor((t - T.clipA) * FPS) + 1)); const nA = String(frameA).padStart(3, '0');
  const punch = [0, ...CUTS].reduce((a, c) => a + (t >= c ? 0.045 * Math.exp(-(t - c) * 9) : 0), 1);
  const shake = [0, ...CUTS].some((c) => t >= c && t < c + 0.25) ? Math.sin(t * 140) * 8 : 0;
  const hit = [0, ...CUTS].some((c) => t >= c && t < c + 0.12) ? 0.5 : 0;
  return (
    <AbsoluteFill style={{background: INK}}>
      <AbsoluteFill style={{transform: `scale(${punch}) translateX(${shake}px)`}}>
        {/* 1 Hook: HALF MARATHON hinter uns */}
        {rng(0, T.clipA + 0.1) && <Glitch t={t} at={0}><Behind t={t} at={0} dur={T.clipA} photo="p8" fx={0.42} fy={0.32} z0={1.25} z1={1.55}>
          <Rays t={t} op={0.15} />
          <Big lines={['HALF', 'MARATHON']} t={t} at={0.1} size={255} top={250} color={LIME} gap={0.18} rot={-3} style={{textShadow: `10px 10px 0 ${INK}`}} />
          <Tag t={t} at={0.9} text="HER FIRST." style={{left: 70, top: 1480}} bg={WHITE} rot={-5} />
          <Tag t={t} at={1.3} text="21.1 KM." style={{right: 70, top: 1600}} bg={LIME} rot={4} />
        </Behind></Glitch>}
        {/* 2 Clip A: 21.1 KM hinter den Läufern */}
        {rng(T.clipA, T.collage + 0.1) && <Glitch t={t} at={T.clipA}><AbsoluteFill style={{background: BLUE, overflow: 'hidden'}}>
          <AbsoluteFill style={{transform: `scale(${interpolate(t - T.clipA, [0, 4], [1.5, 1.75], {extrapolateRight: 'clamp'})})`, transformOrigin: '50% 62%'}}>
            <Img src={staticFile(`hm/cutA/s_${nA}.png`)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', filter: 'saturate(1.3) contrast(1.15)'}} />
            <AbsoluteFill style={{background: 'rgba(22,70,255,0.4)', mixBlendMode: 'multiply'}} />
            <Big lines={['21.1', 'KM']} t={t} at={T.clipA + 0.2} size={430} top={420} color={LIME} gap={0.2} style={{textShadow: `12px 12px 0 ${INK}`, opacity: 0.97}} />
            <Img src={staticFile(`hm/cutA/c_${nA}.png`)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', filter: 'saturate(1.25) contrast(1.12)'}} />
          </AbsoluteFill>
          <Tag t={t} at={T.clipA + 0.6} text="KM 3 · 5:28 /KM" style={{left: 60, top: 1560}} bg={LIME} rot={-3} />
          <Tag t={t} at={T.clipA + 1.4} text="RUN TOGETHER" style={{right: 60, top: 220}} bg={WHITE} rot={4} />
          <Sequence from={Math.round(T.clipA * FPS)} layout="none"><Audio src={staticFile('hm/a.mp4')} startFrom={Math.round(5.5 * FPS)} volume={0.35} /></Sequence>
        </AbsoluteFill></Glitch>}
        {/* 3 Collage: Sticker + Wort hinter dir, alle 0,5 s */}
        {rng(T.collage, T.data + 0.1) && COLL.map(([ph, fx, fy, z, word, bg, col, rot], i) => {
          const a = T.collage + i * 0.5; if (!rng(a, a + 0.5)) return null;
          return <Glitch key={i} t={t} at={a}><Behind t={t} at={a} dur={0.5} photo={ph} fx={fx} fy={fy} z0={z} z1={z * 1.08} bg={bg} sticker>
            <Big lines={[word]} t={t} at={a + 0.02} size={word.length > 5 ? 270 : word.length > 4 ? 320 : 400} top={420} color={col} rot={Number(rot)} gap={0} style={{textShadow: `10px 10px 0 ${INK}55`}} />
            <Big lines={[word]} t={t} at={a + 0.02} size={word.length > 5 ? 270 : word.length > 4 ? 320 : 400} top={1130} color="transparent" stroke={col} rot={-Number(rot)} gap={0} style={{opacity: 0.5}} />
          </Behind></Glitch>; })}
        {/* 4 Daten */}
        {rng(T.data, T.finish + 0.1) && <Glitch t={t} at={T.data}><DataScene t={t} /></Glitch>}
        {/* 5 Ziel */}
        {rng(T.finish, T.ba + 0.1) && <Glitch t={t} at={T.finish}><AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
          <AbsoluteFill style={{transform: `scale(${interpolate(t - T.finish, [0, 4], [1.8, 1.45], {extrapolateRight: 'clamp'})})`, transformOrigin: '45% 60%'}}>
            <OffthreadVideo src={staticFile('hm/c.mp4')} startFrom={Math.round(3.6 * FPS)} volume={0.4} style={{width: W, height: H, objectFit: 'cover', filter: 'saturate(1.3) contrast(1.15)'}} />
          </AbsoluteFill>
          <AbsoluteFill style={{background: 'rgba(22,70,255,0.3)', mixBlendMode: 'multiply'}} />
          <Big lines={['FINISH']} t={t} at={T.finish + 0.3} size={330} top={1250} color={WHITE} gap={0} style={{textShadow: `8px 8px 0 ${BLUE}`}} />
          <Tag t={t} at={T.finish + 0.9} text={`ZEIT ${data.moving}`} style={{left: 60, top: 240}} bg={LIME} rot={-4} />
          <Confetti t={t} at={T.finish + 1.5} />
        </AbsoluteFill></Glitch>}
        {/* 6 Vorher / Nachher */}
        {rng(T.ba, T.stats + 0.1) && <Glitch t={t} at={T.ba}><AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
          <AbsoluteFill style={{clipPath: `polygon(0 0, ${ease(t, T.ba, T.ba + 0.4) * 640}px 0, ${ease(t, T.ba, T.ba + 0.4) * 440}px 100%, 0 100%)`, background: LIME}}>
            <Img src={staticFile('hm/cut/p9.png')} style={{...cover('p9', 0.3, 0.4, 1.35), filter: `${OUTLINE}`}} />
            <Big lines={['BEFORE']} t={t} at={T.ba + 0.3} size={190} top={120} color={INK} gap={0} style={{textAlign: 'left', left: 40}} />
          </AbsoluteFill>
          {t >= T.ba + 1.4 && <AbsoluteFill style={{clipPath: `polygon(${1080 - ease(t, T.ba + 1.4, T.ba + 1.9) * 640}px 0, 1080px 0, 1080px 100%, ${1080 - ease(t, T.ba + 1.4, T.ba + 1.9) * 840}px 100%)`, background: BLUE}}>
            <Img src={staticFile('hm/cut/p3.png')} style={{...cover('p3', 0.6, 0.4, 1.3), filter: `${OUTLINE}`}} />
            <Big lines={['AFTER']} t={t} at={T.ba + 1.8} size={190} top={1560} color={LIME} gap={0} style={{textAlign: 'right', right: 40, left: 'auto'}} />
          </AbsoluteFill>}
          <Confetti t={t} at={T.ba + 2.0} n={50} />
        </AbsoluteFill></Glitch>}
        {/* 7 Stats-Poster */}
        {rng(T.stats, T.end + 0.1) && <Glitch t={t} at={T.stats}><AbsoluteFill style={{background: LIME, overflow: 'hidden'}}>
          <Rays t={t} color={WHITE} op={0.35} />
          {([['21.2', 'KM'], [data.moving, 'ZEIT'], [data.pace, 'MIN/KM'], [String(data.hr), 'Ø PULS']] as [string, string][]).map(([v, k], i) => {
            const p = ease(t, T.stats + 0.2 + i * 0.5, T.stats + 0.6 + i * 0.5, Easing.out(Easing.back(1.6)));
            return <div key={k} style={{position: 'absolute', top: 160 + i * 400, left: 0, right: 0, textAlign: i % 2 ? 'right' : 'left', padding: '0 60px',
              transform: `translateX(${(1 - p) * (i % 2 ? 900 : -900)}px) rotate(${i % 2 ? 2 : -2}deg)`}}>
              <span style={{fontFamily: 'Anton', fontSize: 330, lineHeight: 1, color: INK}}>{v}</span>
              <span style={{fontFamily: 'Anton', fontSize: 90, color: BLUE, marginLeft: 20}}>{k}</span></div>; })}
        </AbsoluteFill></Glitch>}
        {/* 8 Ende */}
        {t >= T.end && <Glitch t={t} at={T.end}><Behind t={t} at={T.end} dur={T.total - T.end} photo="p10" fx={0.4} fy={0.36} z0={1.2} z1={1.45}>
          <Rays t={t} op={0.15} />
          <Big lines={['FIRST', 'OF MANY']} t={t} at={T.end + 0.1} size={340} top={300} color={LIME} gap={0.2} rot={-3} style={{textShadow: `10px 10px 0 ${INK}`}} />
          <Tag t={t} at={T.end + 1.2} text="@SCHAUBEP" style={{left: 0, right: 0, margin: '0 auto', width: 'fit-content', top: 1640}} bg={WHITE} rot={-2} />
        </Behind></Glitch>}
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: hit, pointerEvents: 'none'}} />
      {/* Ton: nur Effekte + Originalton, keine Musik (Song kommt in der Instagram-App) */}
      {[0, ...CUTS].map((c, i) => <Sfx key={'k' + i} at={c} name="kick" vol={0.7} />)}
      {[0, ...CUTS].map((c, i) => <Sfx key={'w' + i} at={Math.max(0, c - 0.12)} name="whoosh" vol={0.5} />)}
      <Sfx at={0.1} name="hit" vol={0.6} />
      {COLL.map((_, i) => <Sfx key={'c' + i} at={T.collage + i * 0.5} name={i % 2 ? 'pop' : 'shutter'} vol={0.6} />)}
      {Array.from({length: 6}).map((_, k) => <Sfx key={'t' + k} at={T.data + 1.6 + k * 0.25} name="tick" vol={0.35} />)}
      <Sfx at={T.finish + 1.5} name="applause" vol={0.5} /><Sfx at={T.finish + 1.5} name="sparkle" vol={0.5} />
      <Sfx at={T.ba + 1.4} name="whoosh" vol={0.6} /><Sfx at={T.ba + 2.0} name="sparkle" vol={0.4} />
      {[0, 1, 2, 3].map((k) => <Sfx key={'s' + k} at={T.stats + 0.2 + k * 0.5} name="hit" vol={0.5} />)}
      <Sfx at={T.stats - 1} name="swell" vol={0.4} /><Sfx at={T.end + 1.2} name="sparkle" vol={0.5} />
    </AbsoluteFill>);
};

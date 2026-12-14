// Lauf-Reel im Lauf-Stil (Schwarz + Rot, Daten-Motion-Graphic). Daten aus GPX: src/lauf1Data.json
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, Easing,
  staticFile, useCurrentFrame, random} from 'remotion';
import data from './lauf1Data.json';

export const LAUF_FRAMES = 720;
const FPS = 30;
const RED = '#e0182d';
const BG = '#08080a';
const W = 1080, H = 1920;

// Schriften laden, bevor gerendert wird (sonst flackert Text)
const fontHandle = typeof document !== 'undefined' ? delayRender('fonts') : 0;
if (typeof document !== 'undefined') {
  Promise.all([['Inter', 'Inter.ttf', '100 900'], ['Space Grotesk', 'SpaceGrotesk.ttf', '300 700'],
    ['JetBrains Mono', 'JetBrainsMono.ttf', '100 800']].map(([f, file, w]) =>
    new FontFace(f, `url('${staticFile(file)}')`, {weight: w}).load().then((ff) => document.fonts.add(ff))))
    .then(() => continueRender(fontHandle));
}

const ease = (t: number, a: number, b: number, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const T = {route: 0.3, routeEnd: 4.2, clipA: 4.8, bars: 8.4, clipB: 13.4, card: 16.2, foto: 20.2, end: 24};
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

// Zwei-Wort-Slogan, ein Wort rot, Wörter kommen nacheinander
const Slogan: React.FC<{t: number; at: number; out: number; words: [string, boolean][]; top?: number; size?: number; color?: string; accent?: string}> =
  ({t, at, out, words, top = 300, size = 112, color = '#fff', accent = RED}) => {
    if (t < at - 0.05 || t > out + 0.4) return null;
    const o = 1 - ease(t, out, out + 0.35);
    return (
      <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontFamily: 'Inter',
        fontWeight: 800, fontSize: size, letterSpacing: -3, lineHeight: 1, opacity: o}}>
        {words.map(([w, red], i) => {
          const p = ease(t, at + i * 0.22, at + i * 0.22 + 0.45);
          return <span key={i} style={{display: 'inline-block', marginRight: i < words.length - 1 ? 26 : 0,
            color: red ? accent : color, opacity: p, transform: `translateY(${(1 - p) * 40}px)`}}>{w}</span>;
        })}
      </div>
    );
  };

const Label: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{fontFamily: 'JetBrains Mono', fontWeight: 600, fontSize: 30, letterSpacing: 6,
    color: 'rgba(255,255,255,0.55)', ...style}}>{children}</div>
);

// Funken/Partikel
const Sparks: React.FC<{t: number; n?: number; seed: string; opacity?: number}> = ({t, n = 40, seed, opacity = 1}) => (
  <AbsoluteFill style={{opacity}}>
    {Array.from({length: n}).map((_, i) => {
      const x = random(seed + 'x' + i) * W, y0 = random(seed + 'y' + i) * H, sp = 20 + random(seed + 's' + i) * 60;
      const y = ((y0 - t * sp) % H + H) % H, s = 2 + random(seed + 'r' + i) * 4;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s,
        background: RED, opacity: 0.25 + 0.5 * random(seed + 'o' + i), boxShadow: `0 0 ${s * 3}px ${RED}`}} />;
    })}
  </AbsoluteFill>
);

// Route als leuchtende Linie
const route = data.route as [number, number][];
const BOX = 900;
const pathD = (pts: [number, number][], box: number, ox: number, oy: number) =>
  pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(ox + x * box).toFixed(1)},${(oy + y * box).toFixed(1)}`).join(' ');
const segLen = (() => { let L = 0; const out = [0];
  for (let i = 1; i < route.length; i++) { L += Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]); out.push(L); }
  return out; })();
const at = (p: number): [number, number] => {
  const target = p * segLen[segLen.length - 1];
  let i = segLen.findIndex((l) => l >= target); if (i <= 0) i = 1;
  const f = (target - segLen[i - 1]) / Math.max(1e-6, segLen[i] - segLen[i - 1]);
  return [route[i - 1][0] + (route[i][0] - route[i - 1][0]) * f, route[i - 1][1] + (route[i][1] - route[i - 1][1]) * f];
};

const RouteScene: React.FC<{t: number}> = ({t}) => {
  const p = ease(t, T.route, T.routeEnd, Easing.inOut(Easing.cubic));
  const ox = (W - data.w * BOX) / 2, oy = 470;
  const drift = interpolate(t, [0, T.clipA], [1.0, 1.06]);
  const [hx, hy] = at(Math.max(0.001, p));
  const km = (data.km * p).toFixed(2);
  const dotIn = ease(t, 0, 0.4, Easing.out(Easing.back(2)));
  const outro = ease(t, T.clipA - 0.5, T.clipA);
  const d = pathD(route, BOX, ox, oy);
  return (
    <AbsoluteFill style={{background: BG}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 55%, rgba(224,24,45,${0.16 + 0.1 * p}) 0%, rgba(0,0,0,0) 55%)`}} />
      <Sparks t={t} seed="a" n={30} opacity={0.6} />
      <AbsoluteFill style={{transform: `scale(${drift + outro * 2.2})`, transformOrigin: `${ox + hx * BOX}px ${oy + hy * BOX}px`, opacity: 1 - outro}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
          <path d={d} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
          <path d={d} fill="none" stroke={RED} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" filter="url(#glow)"
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        </svg>
        <div style={{position: 'absolute', left: ox + hx * BOX - 22, top: oy + hy * BOX - 22, width: 44, height: 44, borderRadius: 44,
          background: '#fff', transform: `scale(${dotIn})`, boxShadow: `0 0 0 10px rgba(224,24,45,0.45), 0 0 50px 14px ${RED}`}} />
        <div style={{position: 'absolute', left: ox + hx * BOX + 40, top: oy + hy * BOX - 34, padding: '10px 20px', borderRadius: 40,
          background: 'rgba(20,20,24,0.92)', border: '2px solid rgba(255,255,255,0.15)', fontFamily: 'Space Grotesk', fontWeight: 700,
          fontSize: 34, color: '#fff', opacity: ease(t, 0.6, 1.0), whiteSpace: 'nowrap'}}>{km} km</div>
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 1450, left: 0, right: 0, textAlign: 'center', opacity: ease(t, 0.5, 1) * (1 - outro)}}>
        <div style={{fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 150, color: '#fff', letterSpacing: -4, lineHeight: 1}}>
          {km}<span style={{fontSize: 70, color: RED, marginLeft: 14}}>KM</span></div>
        <Label style={{marginTop: 18}}>OSTSEE · AFTERNOON RUN</Label>
      </div>
      <Slogan t={t} at={0.7} out={T.clipA - 0.6} words={[['Go', false], ['further.', true]]} top={300} />
    </AbsoluteFill>
  );
};

// Clip mit Lauf-Stil-Look (leicht dunkel, rote Vignette) + Kreis-Reveal
const ClipScene: React.FC<{t: number; start: number; from: number; dur: number; children?: React.ReactNode}> = ({t, start, from, dur, children}) => {
  const lt = t - start;
  const r = ease(lt, 0, 0.55, Easing.inOut(Easing.cubic)) * 1300;
  const z = interpolate(lt, [0, dur], [1.12, 1.0]);
  return (
    <AbsoluteFill style={{clipPath: `circle(${r}px at 50% 50%)`}}>
      <AbsoluteFill style={{transform: `scale(${z})`}}>
        <OffthreadVideo src={staticFile('lauf1/clip.mp4')} startFrom={Math.round(from * FPS)} muted
          style={{width: W, height: H, objectFit: 'cover', filter: 'saturate(0.75) contrast(1.12) brightness(0.82)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 35%, rgba(40,0,6,0.75) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.45) 22%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.6) 100%)'}} />
      {children}
    </AbsoluteFill>
  );
};

const StatChip: React.FC<{t: number; at: number; k: string; v: string; style?: React.CSSProperties}> = ({t, at, k, v, style}) => {
  const p = ease(t, at, at + 0.4, Easing.out(Easing.back(1.6)));
  return (
    <div style={{position: 'absolute', padding: '18px 30px', borderRadius: 22, background: 'rgba(10,10,12,0.88)',
      border: `2px solid rgba(224,24,45,0.7)`, transform: `scale(${p})`, opacity: p, ...style}}>
      <Label style={{fontSize: 24, letterSpacing: 4}}>{k}</Label>
      <div style={{fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 60, color: '#fff', lineHeight: 1.1}}>{v}</div>
    </div>
  );
};

// Kilometer-Splits als Balken: je schneller, desto höher und röter
const BarsScene: React.FC<{t: number}> = ({t}) => {
  const lt = t - T.bars;
  const sp = data.splits;
  const best = Math.min(...sp), worst = Math.max(...sp);
  const fade = ease(lt, 0, 0.4) * (1 - ease(t, T.clipB - 0.35, T.clipB));
  const cur = Math.min(sp.length - 1, Math.floor(ease(lt, 0.4, 3.6, Easing.inOut(Easing.quad)) * sp.length));
  const left = 110, bw = 70, gap = 16, base = 1330, maxH = 560;
  return (
    <AbsoluteFill style={{background: BG, opacity: fade}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 70%, rgba(224,24,45,0.18) 0%, rgba(0,0,0,0) 60%)'}} />
      <Sparks t={t} seed="b" n={24} opacity={0.5} />
      <div style={{position: 'absolute', top: 520, left: 0, right: 0, textAlign: 'center'}}>
        <Label>PACE · KM {cur + 1}</Label>
        <div style={{fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 170, lineHeight: 1.05, letterSpacing: -5,
          color: cur >= 8 ? RED : '#fff'}}>{fmt(sp[cur])}<span style={{fontSize: 56, color: 'rgba(255,255,255,0.5)'}}> /km</span></div>
      </div>
      {sp.map((s, i) => {
        const p = ease(lt, 0.4 + i * 0.32, 0.4 + i * 0.32 + 0.5, Easing.out(Easing.back(1.4)));
        const hgt = (0.3 + 0.7 * (worst - s) / (worst - best)) * maxH * p;
        const k = (worst - s) / (worst - best);
        const col = `rgba(224,24,45,${0.25 + 0.75 * k})`;
        return (
          <div key={i} style={{position: 'absolute', left: left + i * (bw + gap), top: base - hgt, width: bw, height: hgt,
            borderRadius: 14, background: i >= 8 ? RED : col, boxShadow: i >= 8 ? `0 0 40px rgba(224,24,45,0.8)` : 'none'}}>
            <div style={{position: 'absolute', bottom: -52, width: bw, textAlign: 'center', fontFamily: 'JetBrains Mono',
              fontSize: 24, color: 'rgba(255,255,255,0.6)', opacity: p}}>{i + 1}</div>
          </div>
        );
      })}
      <Label style={{position: 'absolute', top: 1410, left: 0, right: 0, textAlign: 'center', fontSize: 24}}>KILOMETER</Label>
      <Slogan t={t} at={T.bars + 0.3} out={T.bars + 2.2} words={[['Started', false], ['slow.', true]]} top={300} />
      <Slogan t={t} at={T.bars + 2.5} out={T.clipB - 0.4} words={[['Finished', false], ['fast.', true]]} top={300} />
    </AbsoluteFill>
  );
};

// Roter Kreis wächst → Stats-Karte
const CardScene: React.FC<{t: number}> = ({t}) => {
  const lt = t - T.card;
  const r = ease(lt, 0, 0.7, Easing.inOut(Easing.cubic)) * 1250;
  const cardIn = ease(lt, 0.5, 1.1, Easing.out(Easing.back(1.3)));
  const out = ease(t, T.foto - 0.4, T.foto);
  const stats: [string, string][] = [['DISTANZ', `${data.km} km`], ['ZEIT', data.moving], ['PACE', `${data.pace} /km`], ['Ø PULS', `${data.hr} bpm`]];
  const mini = pathD(route, 300, 30, 20);
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      <AbsoluteFill style={{background: RED, clipPath: `circle(${r}px at 50% 60%)`}} />
      <div style={{position: 'absolute', top: 470, left: 90, right: 90, padding: 50, borderRadius: 40, background: '#fff',
        transform: `translateY(${(1 - cardIn) * 120}px) scale(${0.9 + 0.1 * cardIn})`, opacity: cardIn,
        boxShadow: '0 40px 80px rgba(0,0,0,0.35)'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 50, color: '#111', letterSpacing: -1}}>Afternoon Run</div>
            <div style={{fontFamily: 'JetBrains Mono', fontSize: 24, color: '#888', marginTop: 6, letterSpacing: 2}}>12.12.2026 · OSTSEE</div>
          </div>
          <svg width={240} height={340} viewBox="0 0 360 360" style={{marginRight: -10}}>
            <path d={mini} fill="none" stroke={RED} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round"
              pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(lt, 0.9, 2.2, Easing.inOut(Easing.cubic))} />
          </svg>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '34px 20px', marginTop: 20}}>
          {stats.map(([k, v], i) => {
            const p = ease(lt, 1.0 + i * 0.18, 1.4 + i * 0.18);
            return <div key={k} style={{opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
              <div style={{fontFamily: 'JetBrains Mono', fontWeight: 600, fontSize: 24, letterSpacing: 4, color: '#999'}}>{k}</div>
              <div style={{fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 66, color: '#111', letterSpacing: -2}}>{v}</div>
            </div>;
          })}
        </div>
        <div style={{marginTop: 30, padding: '16px 24px', borderRadius: 18, background: 'rgba(224,24,45,0.1)',
          fontFamily: 'Inter', fontWeight: 700, fontSize: 32, color: RED, opacity: ease(lt, 1.9, 2.3)}}>
          Schnellster km: 2:05 min schneller als der erste
        </div>
      </div>
      <Slogan t={t} at={T.card + 2.0} out={T.foto - 0.4} words={[['Negative', false], ['split.', true]]} top={1390}
        color="#fff" accent="#111" />
    </AbsoluteFill>
  );
};

const FotoScene: React.FC<{t: number}> = ({t}) => {
  const lt = t - T.foto;
  const r = ease(lt, 0, 0.6, Easing.inOut(Easing.cubic)) * 1300;
  const z = interpolate(lt, [0, T.end - T.foto], [1.15, 1.02]);
  const handle = ease(t, T.end - 1.4, T.end - 0.9);
  return (
    <AbsoluteFill style={{clipPath: `circle(${r}px at 50% 50%)`, background: BG}}>
      <AbsoluteFill style={{transform: `scale(${z})`}}>
        <Img src={staticFile('lauf1/foto.jpg')} style={{width: W, height: H, objectFit: 'cover',
          filter: 'saturate(0.7) contrast(1.15) brightness(0.8)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.05) 32%, rgba(0,0,0,0.05) 62%, rgba(0,0,0,0.85) 100%)'}} />
      <Slogan t={t} at={T.foto + 0.6} out={T.end + 1} words={[['Worth', false], ['it.', true]]} top={290} size={130} />
      <div style={{position: 'absolute', top: 1500, left: 0, right: 0, textAlign: 'center', opacity: handle}}>
        <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 56, color: '#fff'}}>@schaubep</div>
        <Label style={{marginTop: 8}}>FOLLOW THE RUN</Label>
      </div>
    </AbsoluteFill>
  );
};

export const LaufReel: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{background: BG}}>
      {t < T.clipA + 0.6 && <RouteScene t={t} />}
      <Sequence from={Math.round(T.clipA * FPS)} durationInFrames={Math.round((T.bars - T.clipA + 0.4) * FPS)}>
        <ClipScene t={t} start={T.clipA} from={0} dur={T.bars - T.clipA}>
          <Slogan t={t} at={T.clipA + 0.5} out={T.bars - 0.3} words={[['Run', false], ['together.', true]]} top={300} />
          <StatChip t={t} at={T.clipA + 0.9} k="KM 1" v="6:09 /km" style={{left: 70, top: 1380}} />
        </ClipScene>
      </Sequence>
      {t >= T.bars && t < T.clipB + 0.6 && <BarsScene t={t} />}
      <Sequence from={Math.round(T.clipB * FPS)} durationInFrames={Math.round((T.card - T.clipB + 0.8) * FPS)}>
        <ClipScene t={t} start={T.clipB} from={4.3} dur={T.card - T.clipB}>
          <Slogan t={t} at={T.clipB + 0.4} out={T.card - 0.2} words={[['Every', false], ['km.', true]]} top={300} />
          <StatChip t={t} at={T.clipB + 0.8} k="KM 9" v="4:04 /km" style={{right: 70, top: 1380}} />
        </ClipScene>
      </Sequence>
      {t >= T.card && t < T.foto + 0.1 && <CardScene t={t} />}
      {t >= T.foto - 0.05 && <FotoScene t={t} />}
    </AbsoluteFill>
  );
};

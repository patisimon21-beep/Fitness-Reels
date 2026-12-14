// Master-Reel "Cinematic Running – Ostsee" (HM Neustadt/Holstein). 30 s, 120 BPM (Beat = 0,5 s), Drop der Musik bei 16 s.
// Weisse Konturen (Cutouts), Kino-Look in Blau/Gold (kein Rot), Daten nur aus hmData.json (GPX).
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, Easing, interpolate, staticFile, useCurrentFrame, random} from 'remotion';
import data from './hmData.json';
import {ease, fade, Sfx, Grain, clock, mmss} from './HmStyles';

const FPS = 30, W = 1080, H = 1920;
export const MASTER_FRAMES = 900;
const NAVY = '#06121f', SUN = '#ffc766', CREAM = '#f5ecd9';
const OUT = 'drop-shadow(9px 0 0 #fff) drop-shadow(-9px 0 0 #fff) drop-shadow(0 9px 0 #fff) drop-shadow(0 -9px 0 #fff) drop-shadow(16px 22px 18px rgba(0,0,0,0.45))';
const route = data.route as [number, number][]; const splits = data.splits as number[];
const RW = 920, RH = Math.round(RW * (data.h as number));
const pathD = route.map(([x, y], i) => `${i ? 'L' : 'M'}${(x * RW).toFixed(1)},${(y * RW).toFixed(1)}`).join(' ');
const cum = splits.reduce<number[]>((a, s) => (a.push((a[a.length - 1] ?? 0) + s), a), []);
const elapsedMin = (km: number) => { const k = Math.min(20, Math.floor(km)); return (cum[k - 1] ?? 0) + (km - k) * splits[k]; };

const Word: React.FC<{text: string; top: number; size: number; color?: string; t: number; op?: number; rot?: number; x?: number}> = ({text, top, size, color = CREAM, t, op = 1, rot = 0, x = 0}) => (
  <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontFamily: 'Anton', fontSize: size, lineHeight: 0.95, letterSpacing: 4, color, whiteSpace: 'nowrap', opacity: op * ease(t, 0, 0.25),
    transform: `translateX(${x + (1 - ease(t, 0, 0.5)) * 140}px) rotate(${rot}deg)`, textShadow: '0 10px 40px rgba(0,0,0,0.5)'}}>{text}</div>);
const Tag: React.FC<{text: string; t: number; a: number; style: React.CSSProperties; big?: boolean}> = ({text, t, a, style, big}) => (
  <div style={{position: 'absolute', fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: big ? 54 : 38, letterSpacing: 5, color: NAVY, background: CREAM, padding: '8px 26px', whiteSpace: 'nowrap',
    opacity: ease(t, a, a + 0.15), transform: `scale(${0.6 + 0.4 * ease(t, a, a + 0.3, Easing.out(Easing.back(2)))})`, boxShadow: '8px 10px 0 rgba(0,0,0,0.45)', ...style}}>{text}</div>);
// Szene: weisse Blitz-Kante + schneller Push beim Eintritt
const Scene: React.FC<{a: number; b: number; children: (t: number) => React.ReactNode}> = ({a, b, children}) => {
  const f = useCurrentFrame(); const t = f / FPS - a;
  return (<Sequence from={Math.round(a * FPS)} durationInFrames={Math.round((b - a) * FPS)}>
    <AbsoluteFill style={{overflow: 'hidden', background: NAVY, transform: `scale(${1 + 0.05 * Math.exp(-t * 9)})`}}>{children(t)}
      <AbsoluteFill style={{background: '#fff', opacity: 0.55 * Math.max(0, 1 - t / 0.12)}} /></AbsoluteFill></Sequence>);
};
const Blur: React.FC<{ph: string; t: number; z0?: number}> = ({ph, t, z0 = 1.3}) => (
  <Img src={staticFile(`hm/${ph}.jpg`)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', transform: `scale(${z0 + t * 0.03})`, filter: 'blur(22px) brightness(0.55) saturate(1.2)'}} />);
const Cut: React.FC<{ph: string; t: number; top?: number; w?: number; dx?: number}> = ({ph, t, top = 260, w = 1.05, dx = 0}) => (
  <Img src={staticFile(`hm/cut/${ph}.png`)} style={{position: 'absolute', width: W * w, left: -W * (w - 1) / 2 + dx + Math.sin(t * 1.3) * 6, top: top + (1 - ease(t, 0.05, 0.45)) * 130 - t * 8, opacity: ease(t, 0.05, 0.3), filter: OUT}} />);
const CutA = (t: number, rate: number, from: number) => { const n = String(Math.min(120, 1 + Math.floor((from - 5.5) * FPS + t * FPS * rate))).padStart(3, '0'); return n; };

export const HmMaster: React.FC = () => {
  const f = useCurrentFrame(); const T = f / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('hm/musik.mp3')} volume={0.9} />
      <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.05)'}}>
        {/* 1 HOOK 0–4 */}
        <Scene a={0} b={4}>{(t) => (<>
          <Blur ph="p9" t={t} />
          <Word text="21.1" top={300} size={560} t={t} color={SUN} op={0.95} />
          <Word text="KM" top={820} size={260} t={t - 0.3} />
          <Cut ph="p9" t={t} top={300} />
          <Tag text="HER FIRST HALF MARATHON" t={t} a={1.2} style={{left: 90, top: 1500, transform: 'rotate(-3deg)'}} />
          <Tag text="BALTIC COAST · 09.08.2026" t={t} a={2} style={{right: 90, top: 1610}} />
        </>)}</Scene>
        {/* 2 START 4–8: Clip A in Zeitlupe, Wort hinter den Läufern */}
        <Scene a={4} b={8}>{(t) => { const n = CutA(t, 0.5, 5.5); return (<>
          <Img src={staticFile(`hm/cutA/s_${n}.png`)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', transform: `scale(${1.5 + t * 0.04})`, transformOrigin: '50% 62%', filter: 'saturate(1.15) contrast(1.1)'}} />
          <AbsoluteFill style={{background: 'rgba(8,40,80,0.35)', mixBlendMode: 'multiply'}} />
          <Word text="SUNDAY" top={400} size={300} t={t} op={0.95} /><Word text="09.08." top={700} size={380} t={t - 0.15} color={SUN} op={0.95} />
          <Img src={staticFile(`hm/cutA/c_${n}.png`)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', transform: `scale(${1.5 + t * 0.04})`, transformOrigin: '50% 62%', filter: 'saturate(1.15) contrast(1.1)'}} />
          <Tag text="GPS TRACK" t={t} a={0.6} style={{left: 60, top: 1520}} />
          <Tag text="5:28 /KM" t={t} a={1.6} style={{right: 60, top: 1520, transform: 'rotate(2deg)'}} big />
        </>); }}</Scene>
        {/* 3 ROUTE 8–12: echte GPS-Strecke, Pace und Zeit aus den Splits */}
        <Scene a={8} b={12}>{(t) => { const p = ease(t, 0.3, 3.5, Easing.inOut(Easing.quad)); const km = p * 21.24; const k = Math.min(20, Math.floor(km)); const idx = Math.min(route.length - 1, Math.round(p * (route.length - 1)));
          const [dx, dy] = route[idx]; const em = elapsedMin(Math.min(km, 21)); const ps = splits[k]; const tot = Math.round(p * 6917);
          return (<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #0e3358, ${NAVY} 75%)`}}>
            <div style={{position: 'absolute', left: 80, top: 330, fontFamily: 'JetBrains Mono', fontSize: 34, letterSpacing: 8, color: SUN, opacity: ease(t, 0, 0.3)}}>THE ROUTE</div>
            <svg style={{position: 'absolute', left: 80, top: 440, overflow: 'visible'}} width={RW} height={RH + 40}>
              <path d={pathD} stroke="rgba(255,255,255,0.12)" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <path d={pathD} stroke={SUN} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} style={{filter: 'drop-shadow(0 0 16px rgba(255,199,102,0.8))'}} />
              <circle cx={dx * RW} cy={dy * RW} r={22} fill="#fff" style={{filter: 'drop-shadow(0 0 20px #fff)'}} /></svg>
            <div style={{position: 'absolute', left: 80, top: 960, fontFamily: 'Anton', color: CREAM}}>
              <div style={{fontSize: 330, lineHeight: 1}}>{km.toFixed(1)}<span style={{fontSize: 110, color: SUN}}> KM</span></div>
              <div style={{fontFamily: 'JetBrains Mono', fontSize: 62, letterSpacing: 4, marginTop: 6}}>{clock(Math.round(em * 60))} · {mmss(ps)} /KM</div></div>
            <div style={{position: 'absolute', left: 80, right: 80, top: 1430, height: 220, display: 'flex', alignItems: 'flex-end', gap: 6}}>
              {splits.map((s, i) => { const show = ease(t, 0.3 + i * 0.12, 0.55 + i * 0.12); return <div key={i} style={{flex: 1, height: (5.95 - s) * 190 * show + 20, background: i <= k && km < 21.2 ? '#fff' : SUN, opacity: 0.35 + 0.65 * show, borderRadius: 3}} />; })}</div>
            <div style={{position: 'absolute', left: 80, top: 1670, fontFamily: 'JetBrains Mono', fontSize: 28, letterSpacing: 5, color: 'rgba(255,255,255,0.7)', opacity: ease(t, 1.5, 2)}}>21 SPLITS · 5:01 – 5:46 /KM · +228 M</div>
          </AbsoluteFill>); }}</Scene>
        {/* 4 BUILD 12–16: ein Schnitt pro Sekunde, Beat-synchron */}
        {[{ph: 'p8', w: 'FOCUS', s: 'AVG 5:26 /KM'}, {ph: 'p2', w: 'STEADY', s: 'HR 147 AVG'}, {ph: 'p10', w: 'JOY', s: 'NO RUSH'}, {ph: 'p9', w: 'READY', s: '3 · 2 · 1'}].map((c, i) => (
          <Scene key={i} a={12 + i} b={13 + i}>{(t) => (<>
            <Blur ph={c.ph} t={t} z0={1.4} />
            <Word text={c.w} top={420} size={Math.min(420, Math.round(1000 / (c.w.length * 0.5)))} t={t} color={i % 2 ? SUN : CREAM} op={0.95} rot={i % 2 ? 3 : -3} />
            <Cut ph={c.ph} t={t} top={300} w={1.12} /><Tag text={c.s} t={t} a={0.15} style={{left: 70 + (i % 2) * 300, top: 1560}} />
          </>)}</Scene>))}
        {/* 5 DROP 16–20 */}
        <Scene a={16} b={18}>{(t) => { const n = CutA(t, 1, 7.5); return (<>
          <Img src={staticFile(`hm/cutA/s_${n}.png`)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', transform: `scale(${1.7 + t * 0.08})`, transformOrigin: '50% 62%', filter: 'saturate(1.2) contrast(1.12)'}} />
          <AbsoluteFill style={{background: 'rgba(8,40,80,0.4)', mixBlendMode: 'multiply'}} />
          <Word text="5:26" top={360} size={560} t={t} color={SUN} op={0.97} /><Word text="/KM" top={900} size={220} t={t - 0.2} />
          <Img src={staticFile(`hm/cutA/c_${n}.png`)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', transform: `scale(${1.7 + t * 0.08})`, transformOrigin: '50% 62%', filter: 'saturate(1.2) contrast(1.12)'}} />
          <Tag text="AVERAGE PACE" t={t} a={0.4} style={{left: 70, top: 1560}} big />
        </>); }}</Scene>
        <Scene a={18} b={20}>{(t) => (<AbsoluteFill>
          <OffthreadVideo src={staticFile('hm/c.mp4')} startFrom={Math.round(3.4 * FPS)} volume={0.25} playbackRate={0.6} style={{width: W, height: H, objectFit: 'cover', transform: 'scale(1.4)', filter: 'saturate(1.15) contrast(1.12)'}} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,40,80,0.45), transparent 50%, rgba(0,0,0,0.6))'}} />
          <Word text="THE FINAL STRETCH" top={1340} size={120} t={t} />
        </AbsoluteFill>)}</Scene>
        {/* 6 ZIEL 20–24: Medaille, Uhr zählt auf die echte Zeit */}
        <Scene a={20} b={24}>{(t) => { const sec = Math.round(ease(t, 0.2, 2.2, Easing.out(Easing.cubic)) * 6917); return (<AbsoluteFill>
          <OffthreadVideo src={staticFile('hm/c.mp4')} startFrom={Math.round(15.2 * FPS)} volume={0.3} style={{width: W, height: H, objectFit: 'cover', transform: 'scale(1.45)', filter: 'saturate(1.1) contrast(1.1) brightness(0.8)'}} />
          <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,0.75), transparent 60%)'}} />
          <div style={{position: 'absolute', top: 1180, left: 0, right: 0, textAlign: 'center', fontFamily: 'Anton', fontSize: 250, color: CREAM, letterSpacing: 2, opacity: ease(t, 0, 0.3), textShadow: '0 8px 40px rgba(0,0,0,0.6)'}}>{clock(sec)}</div>
          <Tag text="MOVING TIME 1:55:17" t={t} a={2.3} style={{left: 90, top: 1500, fontSize: 30}} />
        </AbsoluteFill>); }}</Scene>
        {/* 7 FINISHER 24–28 */}
        <Scene a={24} b={26}>{(t) => (<>
          <Blur ph="p3" t={t} /><Word text="FINISHER" top={380} size={330} t={t} color={SUN} op={0.97} />
          <Cut ph="p3" t={t} top={330} w={1.05} /><Tag text="MEDAL. EARNED." t={t} a={0.5} style={{left: 80, top: 1560}} big />
        </>)}</Scene>
        <Scene a={26} b={28.4}>{(t) => (<>
          <Img src={staticFile('hm/p4.jpg')} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', transform: `scale(${1.05 + t * 0.03})`}} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.6), transparent 40%)'}} /><Word text="TOGETHER" top={150} size={230} t={t} /><Tag text="RUN. SHARE. REPEAT." t={t} a={0.5} style={{right: 70, top: 1600}} />
        </>)}</Scene>
        {/* 8 END CARD 28–30 */}
        <Scene a={28} b={30}>{(t) => (<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #12406b, ${NAVY} 80%)`, alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: 'Anton', color: CREAM}}>
          <svg style={{position: 'absolute', left: 80, top: 1250, opacity: 0.25}} width={RW} height={RH}><path d={pathD} stroke={SUN} strokeWidth={8} fill="none" /></svg>
          <div style={{fontSize: 210, lineHeight: 1, opacity: ease(t, 0, 0.5)}}>HER FIRST.</div>
          <div style={{fontFamily: 'JetBrains Mono', fontSize: 44, letterSpacing: 6, marginTop: 50, color: SUN, opacity: ease(t, 0.3, 0.8)}}>21.2 KM · 1:55:17 · 5:26 /KM</div>
          <div style={{fontFamily: 'JetBrains Mono', fontSize: 40, letterSpacing: 6, marginTop: 36, opacity: ease(t, 0.6, 1.1)}}>@SCHAUBEP</div>
        </AbsoluteFill>)}</Scene>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,95,125,0.25), transparent 50%)', mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(255,150,50,0.22), transparent 50%)', mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, transparent 45%, rgba(0,0,0,0.5) 100%)'}} />
      <Grain f={f} op={0.15} />
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - ease(T, 0, 0.5, Easing.linear), ease(T, 29.4, 30, Easing.linear))}} />
      {/* SFX auf die Musik-Akzente */}
      <Sfx at={0.1} name="swell" vol={0.5} /><Sfx at={4} name="whoosh" vol={0.5} /><Sfx at={8} name="whoosh" vol={0.5} /><Sfx at={11.3} name="rise" vol={0.5} />
      {[12, 13, 14, 15].map((s) => <Sfx key={s} at={s} name="tick" vol={0.5} />)}
      <Sfx at={16} name="hit" vol={0.8} /><Sfx at={18} name="whoosh" vol={0.5} /><Sfx at={20} name="whoosh" vol={0.5} /><Sfx at={22} name="sparkle" vol={0.4} />
      <Sfx at={24} name="hit" vol={0.6} /><Sfx at={24.3} name="applause" vol={0.35} /><Sfx at={28} name="hit" vol={0.6} />
    </AbsoluteFill>);
};

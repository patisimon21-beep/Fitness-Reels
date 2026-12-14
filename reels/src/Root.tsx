import {Composition} from 'remotion';
import {GymReps, GymMood, GymStrip, GymClean, G3_FRAMES} from './Gym3';
import {GymCut, GYM_FRAMES} from './GymCut';
import {SveaCinema, SveaBeat, SveaNoir, S1_FRAMES, S2_FRAMES, S3_FRAMES} from './Svea';
import {Reel} from './Reel';
import {NobodyCame} from './NobodyCame';
import {NobodyCamePower} from './NobodyCamePower';
import {HmReel, HM_FRAMES} from './HmReel';
import {HmPop, POP_FRAMES} from './HmPop';
import {HmMaster, MASTER_FRAMES} from './HmMaster';
import {HmFilm, HmZine, HmHud, FILM_FRAMES, ZINE_FRAMES, HUD_FRAMES} from './HmStyles';
import {HmZine2, HmCin, HmCineZine, ZINE2_FRAMES, CIN_FRAMES, CZ_FRAMES} from './HmStyles2';
import {LaufReel, LAUF_FRAMES} from './LaufReel';

export const Root = () => (
  <>
  <Composition id="GymClean" component={GymClean} durationInFrames={G3_FRAMES} fps={24} width={1080} height={1920} />
  <Composition id="GymReps" component={GymReps} durationInFrames={G3_FRAMES} fps={24} width={1080} height={1920} />
  <Composition id="GymMood" component={GymMood} durationInFrames={G3_FRAMES} fps={24} width={1080} height={1920} />
  <Composition id="GymStrip" component={GymStrip} durationInFrames={G3_FRAMES} fps={24} width={1080} height={1920} />
  <Composition id="GymCut" component={GymCut} durationInFrames={GYM_FRAMES} fps={24} width={1080} height={1920} />
  <Composition id="SveaCinema" component={SveaCinema} durationInFrames={S1_FRAMES} fps={24} width={1080} height={1920} />
  <Composition id="SveaBeat" component={SveaBeat} durationInFrames={S2_FRAMES} fps={24} width={1080} height={1920} />
  <Composition id="SveaNoir" component={SveaNoir} durationInFrames={S3_FRAMES} fps={24} width={1080} height={1920} />
  <Composition id="HmFilm" component={HmFilm} durationInFrames={FILM_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="HmZine" component={HmZine} durationInFrames={ZINE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="HmHud" component={HmHud} durationInFrames={HUD_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="HmZine2" component={HmZine2} durationInFrames={ZINE2_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="HmCin" component={HmCin} durationInFrames={CIN_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="HmCineZine" component={HmCineZine} durationInFrames={CZ_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="HmMaster" component={HmMaster} durationInFrames={MASTER_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="HmPop" component={HmPop} durationInFrames={POP_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="HmReel" component={HmReel} durationInFrames={HM_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="LaufReel" component={LaufReel} durationInFrames={LAUF_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="NobodyCamePower" component={NobodyCamePower} durationInFrames={408} fps={30} width={1080} height={1920} />
  <Composition
    id="NobodyCame"
    component={NobodyCame}
    durationInFrames={302}
    fps={30}
    width={1080}
    height={1920}
  />
  <Composition
    id="Reel"
    component={Reel}
    durationInFrames={150}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{title: 'Dein erstes Reel', subtitle: 'gemacht mit Remotion'}}
  />
  </>
);

import {Composition} from 'remotion';
import {Reel} from './Reel';
import {NobodyCame} from './NobodyCame';
import {NobodyCamePower} from './NobodyCamePower';
import {HmReel, HM_FRAMES} from './HmReel';
import {HmPop, POP_FRAMES} from './HmPop';
import {HmFilm, HmZine, HmHud, FILM_FRAMES, ZINE_FRAMES, HUD_FRAMES} from './HmStyles';
import {LaufReel, LAUF_FRAMES} from './LaufReel';

export const Root = () => (
  <>
  <Composition id="HmFilm" component={HmFilm} durationInFrames={FILM_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="HmZine" component={HmZine} durationInFrames={ZINE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="HmHud" component={HmHud} durationInFrames={HUD_FRAMES} fps={30} width={1080} height={1920} />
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

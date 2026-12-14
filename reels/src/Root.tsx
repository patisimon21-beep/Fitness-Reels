import {Composition} from 'remotion';
import {Reel} from './Reel';
import {NobodyCame} from './NobodyCame';
import {NobodyCamePower} from './NobodyCamePower';
import {LaufReel, LAUF_FRAMES} from './LaufReel';

export const Root = () => (
  <>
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

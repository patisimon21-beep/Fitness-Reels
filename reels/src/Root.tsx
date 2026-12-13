import {Composition} from 'remotion';
import {Reel} from './Reel';
import {NobodyCame} from './NobodyCame';

export const Root = () => (
  <>
  <Composition
    id="NobodyCame"
    component={NobodyCame}
    durationInFrames={413}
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

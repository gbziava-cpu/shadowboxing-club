// Pre-rendered "build" media per shop product, matched by product name.
// start = empty opening frame, video = the build clip, end = its final frame.
// Products without media fall back to a labeled placeholder.
import type { BuildMediaSet } from '../components/showcase/BuildMedia';

const media: Record<string, BuildMediaSet> = {
  'Pro Boxing Gloves 14oz': {
    start: require('../../assets/media/gloves-start.jpg'),
    video: require('../../assets/media/gloves-build.mp4'),
    end: require('../../assets/media/gloves-end.jpg'),
    revealAt: 0.9,
  },
};

export const productMedia = (name: string): BuildMediaSet | undefined => media[name];

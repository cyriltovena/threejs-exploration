import { EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

export const PostEffects = () => (
  <EffectComposer multisampling={4} enableNormalPass={false}>
    <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.009} />
    <Vignette eskil={false} offset={0.19} darkness={0.22} />
  </EffectComposer>
);

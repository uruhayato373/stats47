// 内部比較専用。配信用の Root には登録しない。
import React from 'react';
import { Composition, getInputProps, registerRoot } from 'remotion';
import { Story } from './Story';

const props = getInputProps<React.ComponentProps<typeof Story>>();
registerRoot(() => (
  <>
    <Composition
      id="ReviewStill"
      component={Story}
      defaultProps={props}
      width={1080}
      height={1350}
      fps={24}
      durationInFrames={1}
    />
    <Composition
      id="ReviewVideo"
      component={Story}
      defaultProps={props}
      width={1080}
      height={1920}
      fps={24}
      durationInFrames={240}
    />
  </>
));

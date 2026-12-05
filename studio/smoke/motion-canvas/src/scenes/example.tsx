import {Circle, Txt, makeScene2D} from '@motion-canvas/2d';
import {all, createRef} from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  view.fill('#0b1026');
  const circle = createRef<Circle>();
  const label = createRef<Txt>();
  view.add(<Circle ref={circle} size={280} fill={'#e0b45a'} />);
  view.add(<Txt ref={label} text={'Motion Canvas works'} fill={'#f4efe3'} fontSize={64} y={320} opacity={0} />);
  yield* all(circle().scale(1.6, 1).to(1, 1), label().opacity(1, 1));
});

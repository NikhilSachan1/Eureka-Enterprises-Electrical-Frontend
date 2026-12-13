import { DestroyRef, signal } from '@angular/core';
import { IResendCountdown } from '../types/candidate.interface';

/** Counts down once a second; stops when it reaches 0 or the component is destroyed. */
export const createResendCountdown = (
  destroyRef: DestroyRef
): IResendCountdown => {
  const secondsLeft = signal(0);
  let timer: ReturnType<typeof setInterval> | null = null;

  const stop = (): void => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  destroyRef.onDestroy(stop);

  return {
    secondsLeft: secondsLeft.asReadonly(),
    start(seconds: number): void {
      stop();
      secondsLeft.set(Math.max(0, Math.ceil(seconds)));
      if (secondsLeft() === 0) {
        return;
      }
      timer = setInterval(() => {
        secondsLeft.update(value => value - 1);
        if (secondsLeft() <= 0) {
          stop();
        }
      }, 1000);
    },
  };
};

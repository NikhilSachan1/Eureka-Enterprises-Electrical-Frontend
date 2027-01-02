import { Signal } from '@angular/core';

/** One value of a document tab kept in the URL ('' when not set). */
export interface IDocTabParam {
  value: Signal<string>;
  set(value: string): void;
}

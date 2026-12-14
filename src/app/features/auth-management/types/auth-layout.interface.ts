/** One point listed on the auth brand panel. */
export interface IAuthBrandHighlight {
  icon: string;
  title: string;
  description: string;
}

/** Text and points shown on the left brand panel of the auth screens. */
export interface IAuthBrandContent {
  eyebrow: string;
  headline: string;
  description: string;
  highlights: IAuthBrandHighlight[];
}

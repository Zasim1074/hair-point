export interface Stylist {
  name: string;
  /** What they are best at, in a few words. */
  speciality: string;
  /** Portrait in public/images/stylists/, 3:4. */
  photo: string;
}

/** Empty until the owner supplies real names, photos and consent. The section stays hidden while it is. */
export const stylists: readonly Stylist[] = [];

/**
 * Raise this whenever a photo changes under the same name, so no browser or server keeps the old copy.
 * Do it after the new files are in place: an open page asks for the new number at once and would store the old photo under it.
 */
const photoVersion = "?v=14";

/** The address of a photo in public/images/. */
export const photo = (path: string) => `/images/${path}.webp${photoVersion}`;

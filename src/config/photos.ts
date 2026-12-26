/**
 * Raise this whenever a photo changes under the same name, so no browser or server keeps the old copy.
 * Do it after the new files are in place: an open page asks for the new number at once and would store the old photo under it.
 */
const photoVersion = "?v=10";

/** The address of a model or lookbook photo. */
export const photo = (path: string) => `/images/${path}.webp${photoVersion}`;

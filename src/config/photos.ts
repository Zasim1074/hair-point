/** Raise this whenever a photo changes under the same name, so no browser or server keeps the old copy. */
export const photoVersion = "?v=3";

/** The address of a model or lookbook photo. */
export const photo = (path: string) => `/images/${path}.webp${photoVersion}`;

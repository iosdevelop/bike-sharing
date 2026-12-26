/** Prefix a site path with the base the site is published under. */
export const url = (path = "") =>
  `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path}`;

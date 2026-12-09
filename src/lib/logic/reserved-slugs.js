// App routes. A simple page from content/pages/ cannot take these addresses (spec 5.5).
export const RESERVED_SLUGS = [
  'book', 'room', 'pay', 'account', 'login', 'signup', 'reset', 'cabinet', 'api', 'dev', 'privacy', 'agreement'
];

/** Simple page file name: lowercase latin letters, digits and hyphens. */
export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

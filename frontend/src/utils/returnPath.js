/**
 * The page to return to after signing in or up, taken from `?from=`.
 * Only paths inside this app are accepted, so a crafted link cannot send
 * someone to another site after they enter their password.
 */
export const readReturnPath = (search) => {
  const from = new URLSearchParams(search).get('from');
  return from && /^\/(?![/\\])/.test(from) ? from : null;
};

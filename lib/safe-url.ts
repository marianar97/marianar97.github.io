// The links a note or book may contain: HTTPS links, links to a heading ("#summary"), and links to
// another page of this site ("/thinking-space/notes/mental-models"). Anything else comes back as null
// and is rendered as plain text. A path that starts with "//" names another site, so it is refused.
export function safeUrl(url: string) {
  return /^(#[a-z0-9-]+|\/(?!\/)[a-z0-9/-]+(#[a-z0-9-]+)?|https:\/\/\S+)$/i.test(
    url,
  )
    ? url
    : null;
}

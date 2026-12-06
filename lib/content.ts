export type SocialLabel = "GitHub" | "LinkedIn" | "X" | "Email";

export interface Social {
  label: SocialLabel;
  href: string;
}

export const site = {
  name: "Mariana Ramirez Duque",
  description: "Founding engineer at Fulcrum.",
  // Where the site lives. Page addresses in search results, link previews, and the sitemap start here.
  url: "https://marianaramirezduque.com",
  // The picture shown beside a link to any page of the site: a square cut from the Medellín poster.
  preview: {
    url: "/images/medellin-link-preview.jpg",
    width: 496,
    height: 496,
    type: "image/jpeg",
    alt: "Illustrated Medellín skyline surrounded by green hills and tropical leaves.",
  },
  spotifyPlaylistUrl: "https://open.spotify.com/playlist/1C71rB32iP5hL6anUEoi3D",
  socials: [
    { label: "GitHub", href: "https://github.com/marianar97" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/marianaramirezd/" },
    { label: "X", href: "https://x.com/marianaramd" },
    { label: "Email", href: "mailto:hi@marianaramirezduque.com" },
  ] satisfies Social[],
};

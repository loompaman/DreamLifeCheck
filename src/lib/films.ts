export const FILM_KIND = "dreamlifecheck_film_v1";
export type FilmAudience = "girl" | "guy" | "all";
export type FilmTier = "clip" | "movie";

export const lengths = {
  clip: { seconds: 20, price: 24, label: "One moment", detail: "Capture the moment you did it." },
  movie: { seconds: 45, price: 39, label: "The full story", detail: "From your first step to the big moment." },
} as const;

export const examples = {
  "girl-finish": { title: "My first marathon", person: "girl", description: "A runner crosses the finish line, arms raised, and earns her medal." },
  "guy-finish": { title: "My first marathon", person: "guy", description: "A runner trains at sunrise and breaks the ribbon on race day." },
  keys: { title: "The keys to my first home", person: "girl", description: "After packing her boxes, a new homeowner smiles with her keys on the porch." },
  cafe: { title: "Opening my own café", person: "guy", description: "A café owner pours a latte, flips the sign to open and welcomes his first customers." },
} as const;

export type Film = keyof typeof examples;

export const before = { girl: "/for-that-girl/before.webp", guy: "/demo-person.jpg" };

export function startLink(audience: FilmAudience, tier?: FilmTier) {
  const params = new URLSearchParams();
  if (tier) params.set("tier", tier);
  if (audience !== "all") params.set("audience", audience);
  return params.size ? "/start?" + params.toString() : "/start";
}

export const SCENARIOS = [
  { id: "jet",        label: "Private Jet",  emoji: "✈️",  desc: "Gulfstream · Dubai Tarmac",  accent: "#38bdf8", price: 5, demo: "/demo-jet-dubai.png" },
  { id: "ferrari",    label: "Supercar",     emoji: "🏎️", desc: "Ferrari · Lamborghini",       accent: "#f59e0b", price: 5, demo: "/demo-ferrari.png"   },
  { id: "yacht",      label: "Superyacht",   emoji: "🛥️", desc: "Monaco Harbour · Open Sea",   accent: "#2dd4bf", price: 5, demo: "/demo-yacht.png"     },
  { id: "monaco",     label: "Monaco",       emoji: "🏁",  desc: "Casino Square · Grand Prix",  accent: "#a855f7", price: 5, demo: "/demo-monaco.png"    },
  { id: "club",       label: "Night Club",   emoji: "🍾",  desc: "VIP Table · Bottle Service",  accent: "#f472b6", price: 5, demo: "/demo-club.png"      },
  { id: "racetrack",  label: "Race Track",   emoji: "🏆",  desc: "F1 Paddock · Track Day",      accent: "#fb923c", price: 5, demo: "/demo-racetrack.png" },
  { id: "restaurant", label: "Fine Dining",  emoji: "🍽️", desc: "Michelin Star · Rooftop",     accent: "#34d399", price: 5, demo: "/demo-restaurant.png"},
  { id: "jet2",       label: "Jet Boarding", emoji: "🛫",  desc: "Stairs · Golden Hour",       accent: "#818cf8", price: 5, demo: "/demo-jet.png"       },
] as const;

export const PRICE_BY_COUNT: Record<number, number> = {
  1: 5,
  4: 15,
  8: 30,
};

export type Audience = "guy" | "girl";
export type SceneId = (typeof SCENARIOS)[number]["id"];

export function photoCollectionUrl(audience: Audience) {
  return `/for-that-${audience}/photos`;
}

export function videoCollectionUrl(audience: Audience) {
  return `/for-that-${audience}`;
}

export function exampleImage(audience: Audience, scene: SceneId) {
  return `/for-that-${audience}/${scene}.webp`;
}

export function uploadUrl(audience: Audience, scene?: SceneId) {
  const params = new URLSearchParams({ collection: audience });
  if (scene) params.set("scene", scene);
  return `/upload?${params}`;
}

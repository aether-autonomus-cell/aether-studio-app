/** Random cinematic prompt bank for the dice button. */
export const RANDOM_PROMPTS: string[] = [
  "A neon-drenched Tokyo alley at night, rain slicking the pavement, a lone figure with a red umbrella walking away from camera",
  "Vast desert dunes at golden hour, a lone traveler cresting the ridge, hawks circling in the warm haze",
  "Derelict space station orbiting a violet nebula, starlight flickering across cracked observation glass",
  "Slow waves rolling onto a black-sand beach at dusk, lighthouse beam sweeping the horizon",
  "Misty pine forest at sunrise, god rays cutting through the canopy, deer drinking at a stream",
  "Cyberpunk highway at midnight, magenta and cyan signs buzzing, traffic streaming toward a glowing skyline",
  "Portrait of a dancer in an empty studio, single spotlight, dust motes drifting through the beam",
  "Abandoned film noir street, one flickering sign, heavy rain, shadows stretching down the alley",
  "Aurora over a frozen mountain lake, reflections rippling across the ice",
  "Synthwave sunset over a chrome grid desert, retro sun melting into the horizon",
  "Cozy candlelit workshop at night, sparks from a tiny forge, warm amber glow on copper tools",
  "Aerial glide over emerald rice terraces at dawn, mist pooling in the valleys",
  "Hurricane swell seen from a cliff path, spray exploding against the rocks, storm light",
  "Vintage motorbike cruising a coastal highway at magic hour, ocean glittering below",
  "A quiet library during a snowstorm, window light soft on floating dust, pages turning by themselves",
];

export function randomPrompt(rng: () => number = Math.random): string {
  return RANDOM_PROMPTS[Math.floor(rng() * RANDOM_PROMPTS.length) % RANDOM_PROMPTS.length];
}

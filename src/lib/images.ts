const PLACEHOLDER_IMAGES = [
  "https://images.pexels.com/photos/36713810/pexels-photo-36713810.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  "https://images.pexels.com/photos/20043916/pexels-photo-20043916.png?auto=compress&cs=tinysrgb&h=650&w=940",
  "https://images.pexels.com/photos/40725604/pexels-photo-40725604.png?auto=compress&cs=tinysrgb&h=650&w=940",
  "https://images.pexels.com/photos/10863258/pexels-photo-10863258.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  "https://images.pexels.com/photos/39539336/pexels-photo-39539336.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  "https://images.pexels.com/photos/36713799/pexels-photo-36713799.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
];

const DESTINATION_IMAGE_RULES: ReadonlyArray<{ pattern: RegExp; src: string }> = [
  { pattern: /\b(bishoftu|debre\s*zeyit|hor[ae]\s*lake)\b/i, src: "/images/bishoftu.jpeg" },
  { pattern: /\b(wenchi|wonchi)\b/i, src: "/images/wenchi.jpg" },
  { pattern: /\b(lalibela|rock[-\s]*hewn)\b/i, src: "/images/lalibela.jpeg" },
  { pattern: /\b(simien|semien|ras\s*dashen)\b/i, src: "/images/simien.jpg" },
  { pattern: /\b(bahir\s*dar|lake\s*tana|tis\s*issat|blue\s*nile\s*falls)\b/i, src: "/images/bahir-dar.jpg" },
  { pattern: /\b(gondar|gonder|fasil\s*ghebbi|fasilides)\b/i, src: "/images/gondar.jpg" },
  { pattern: /\b(harar|jugol|jugal)\b/i, src: "/images/harar.jpg" },
  { pattern: /\b(sof\s*om[ae]r)\b/i, src: "/images/sof-omar.jpg" },
  { pattern: /\b(bale\s*mountains?|sanetti|harenna)\b/i, src: "/images/bale-mountains.jpg" },
  { pattern: /\b(arba\s*minch|lake\s*chamo|lake\s*abaya|nechisar)\b/i, src: "/images/arba-minch.jpg" },
];

export function destinationImage(d: { id: number; name: string }): string {
  const name = d.name.trim();
  const matched = DESTINATION_IMAGE_RULES.find(({ pattern }) => pattern.test(name));
  if (matched) return matched.src;

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return PLACEHOLDER_IMAGES[hash % PLACEHOLDER_IMAGES.length];
}

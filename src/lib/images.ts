const PLACEHOLDER_IMAGES = [
"https://images.pexels.com/photos/36713810/pexels-photo-36713810.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
"https://images.pexels.com/photos/20043916/pexels-photo-20043916.png?auto=compress&cs=tinysrgb&h=650&w=940",
"https://images.pexels.com/photos/40725604/pexels-photo-40725604.png?auto=compress&cs=tinysrgb&h=650&w=940",
"https://images.pexels.com/photos/10863258/pexels-photo-10863258.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
"https://images.pexels.com/photos/39539336/pexels-photo-39539336.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
"https://images.pexels.com/photos/36713799/pexels-photo-36713799.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
];

const DESTINATION_IMAGES: Record<string, string> = {
"Bishoftu Crater Lakes": "/images/bishoftu.jpeg",
"Wenchi Crater Lake": "/images/wenchi.jpg",
"Rock-Hewn Churches of Lalibela": "/images/lalibela.jpeg",
};

export function destinationImage(d: { id: number; name: string }): string {
const mapped = DESTINATION_IMAGES[d.name];
if (mapped) return mapped;

let hash = 0;
for (let i = 0; i < d.name.length; i++) {
hash = (hash * 31 + d.name.charCodeAt(i)) >>> 0;
}
return PLACEHOLDER_IMAGES[hash % PLACEHOLDER_IMAGES.length];
}

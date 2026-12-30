// Prueba social de Paat que se enseña bajo cada ficha de producto.
// Seguidores en miles, consultados el 30-12-2026: actualizar a mano de vez en
// cuando (TikTok e Instagram no dan el dato sin login de forma estable).
export const PAAT_SOCIAL = {
  tiktok: { url: "https://www.tiktok.com/@patrimarti_11", thousands: 34.7 },
  instagram: { url: "https://www.instagram.com/paat.jumps/", thousands: 18 },
};
export const PAAT_YEARS = 6;
export const PAAT_STUDENTS = 100;

// Shortcodes de reels de @paat.jumps. Cada uno tiene en /public/reels un clip
// de 8 s sin audio (la música de los originales es comercial) y su póster.
export const PAAT_REELS = [
  "DZdKw8RR81r",
  "DcGbElAN2Xv",
  "Dblp7Y1NEgn",
  "DhBX8_XBKA7",
  "DZhlyNFt12j",
  "DaTPnCnt8C3",
];

export const reelUrl = (id: string) => `https://www.instagram.com/reel/${id}/`;

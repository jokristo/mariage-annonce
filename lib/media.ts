import type { Concept } from "./types";

// Médias par défaut par concept — tous Pexels, licence Pexels (usage commercial OK,
// sans attribution requise), URLs CDN vérifiées (200 + content-type média).
// Sources détaillées : voir DESIGN.md §7.
//
// Repli quand le mariage n'a ni vidéo ni photo de couverture :
//   affichage = wedding.video_url > wedding.cover_url > CONCEPT_MEDIA[concept].video/image
// video = fond de hero animé (muet, en boucle) ; image = repli statique ; gallery = état « galerie vide ».

export type ConceptMedia = { video: string | null; image: string; gallery: string[] };

const img = (id: number, ext = "jpeg") =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.${ext}?auto=compress&cs=tinysrgb&w=1600`;

export const CONCEPT_MEDIA: Record<Concept, ConceptMedia> = {
  cinema: {
    video: "https://videos.pexels.com/video-files/854088/854088-hd_1920_1080_25fps.mp4", // bokeh de nuit
    image: img(32763282), // rideau de velours rouge
    gallery: [img(20728625), img(11297768), img(32763282)], // projecteur, lumières de ville, rideau
  },
  boarding: {
    video: "https://videos.pexels.com/video-files/15063279/15063279-hd_1920_1080_60fps.mp4", // hublot au-dessus des nuages
    image: img(4815143), // nuages depuis le hublot (léger)
    gallery: [img(5863541), img(11577095), img(16381917, "png")], // sac/carte/billets, littoral vu du ciel, nuages
  },
};

// Bande-annonce par défaut du concept cinéma (si le mariage n'a pas sa propre vidéo).
// Pexels, licence commerciale OK, CDN vérifié. Intérieur de salle de cinéma (fauteuils rouges).
export const CINEMA_TRAILER = "https://videos.pexels.com/video-files/3134589/3134589-hd_1920_1080_24fps.mp4";

export function heroImage(concept: Concept, coverUrl: string | null): string {
  return coverUrl || CONCEPT_MEDIA[concept]?.image || "";
}

export function heroVideo(concept: Concept, videoUrl: string | null, coverUrl: string | null): string | null {
  // Une vidéo explicite prime ; sinon la vidéo par défaut du concept, mais seulement
  // si le couple n'a pas mis sa propre photo de couverture (sa photo doit gagner).
  if (videoUrl) return videoUrl;
  if (coverUrl) return null;
  return CONCEPT_MEDIA[concept]?.video || null;
}

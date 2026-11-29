// Les types Equipement et Emprunt viennent maintenant du client Prisma,
// qui les génère à partir de prisma/schema.prisma.
import type { Equipement, Emprunt } from "../generated/prisma/client";
export type { Equipement, Emprunt };

// Un équipement avec sa disponibilité calculée (RG-02) et son nombre de prêts actifs
export type EquipementAvecDispo = Equipement & {
  disponible: number;
  pretsActifs: number;
};

// Un emprunt avec l'équipement concerné (relation chargée avec include)
export type EmpruntAvecEquipement = Emprunt & {
  equipement: Equipement;
};

// Réponse renvoyée par les Server Actions, affichée avec le composant Message.
export type Resultat = {
  type: "succes" | "erreur";
  texte: string;
};

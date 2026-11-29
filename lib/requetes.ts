// Lectures dans la base de données, utilisées par les pages (composants serveur).
import { prisma } from "./prisma";
import { calculerDisponibilite, compterActifs } from "./regles";
import type { EquipementAvecDispo } from "./types";

// Tous les équipements, avec leur disponibilité calculée à partir de leurs emprunts
export async function lireEquipements(): Promise<EquipementAvecDispo[]> {
  const equipements = await prisma.equipement.findMany({
    orderBy: { nom: "asc" },
    include: { emprunts: true }, // relation 1:n : on charge les emprunts de chaque équipement
  });

  return equipements.map(({ emprunts, ...equipement }) => ({
    ...equipement,
    disponible: calculerDisponibilite(equipement, emprunts),
    pretsActifs: compterActifs(equipement.id, emprunts),
  }));
}

// Tous les emprunts, du plus récent au plus ancien, avec l'équipement concerné
export async function lireEmprunts() {
  return prisma.emprunt.findMany({
    orderBy: { dateEmprunt: "desc" },
    include: { equipement: true },
  });
}

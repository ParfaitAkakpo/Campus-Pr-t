"use server";

// Server Actions : ces fonctions s'exécutent sur le serveur.
// Les composants clients les appellent comme des fonctions normales.
// Chaque action vérifie les règles de gestion AVANT d'écrire dans la base,
// puis renvoie un message (succès ou erreur) au lieu de faire planter le site (RG-08).
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { validerEmprunt, validerEquipement } from "@/lib/regles";
import type { Resultat } from "@/lib/types";

type DonneesEquipement = {
  nom: string;
  categorie: string;
  description: string | null;
  quantiteTotale: number;
};

// Après chaque modification, on rafraîchit les pages qui affichent les données
function rafraichirPages() {
  revalidatePath("/");
  revalidatePath("/equipements");
  revalidatePath("/emprunts");
}

// On ne fait pas confiance aux données reçues : on enlève les espaces inutiles
function nettoyer(donnees: DonneesEquipement): DonneesEquipement {
  const description = donnees.description?.trim() ?? "";
  return {
    nom: donnees.nom.trim(),
    categorie: donnees.categorie.trim(),
    description: description === "" ? null : description,
    quantiteTotale: Number(donnees.quantiteTotale),
  };
}

// ---------- Équipements ----------

export async function creerEquipement(donneesRecues: DonneesEquipement): Promise<Resultat> {
  const donnees = nettoyer(donneesRecues);
  const erreur = validerEquipement(donnees); // RG-01
  if (erreur) return { type: "erreur", texte: erreur };

  try {
    await prisma.equipement.create({ data: donnees });
  } catch {
    return { type: "erreur", texte: "L'équipement n'a pas pu être enregistré. Réessayez." };
  }

  rafraichirPages();
  return { type: "succes", texte: `« ${donnees.nom} » a été ajouté.` };
}

export async function modifierEquipement(id: number, donneesRecues: DonneesEquipement): Promise<Resultat> {
  const donnees = nettoyer(donneesRecues);
  try {
    // RG-07 : la quantité ne peut pas descendre sous le nombre de prêts actifs
    const pretsActifs = await prisma.emprunt.count({ where: { equipementId: id, dateRetour: null } });
    const erreur = validerEquipement(donnees, pretsActifs);
    if (erreur) return { type: "erreur", texte: erreur };

    await prisma.equipement.update({ where: { id }, data: donnees });
  } catch {
    return { type: "erreur", texte: "La modification n'a pas pu être enregistrée." };
  }

  rafraichirPages();
  return { type: "succes", texte: `« ${donnees.nom} » a été modifié.` };
}

export async function supprimerEquipement(id: number): Promise<Resultat> {
  try {
    // RG-06 : interdit si l'équipement a au moins un emprunt (actif ou retourné)
    const nbEmprunts = await prisma.emprunt.count({ where: { equipementId: id } });
    if (nbEmprunts > 0) {
      return { type: "erreur", texte: "Suppression impossible : cet équipement a un historique de prêts." };
    }

    const equipement = await prisma.equipement.delete({ where: { id } });
    rafraichirPages();
    return { type: "succes", texte: `« ${equipement.nom} » a été supprimé.` };
  } catch {
    return { type: "erreur", texte: "La suppression n'a pas pu être effectuée." };
  }
}

// ---------- Emprunts ----------

export async function creerEmprunt(donnees: {
  equipementId: number;
  nomEtudiant: string;
  courrielEtudiant: string;
}): Promise<Resultat> {
  try {
    // La vérification et la création se font dans une transaction :
    // deux prêts envoyés en même temps ne peuvent pas dépasser la quantité.
    const message = await prisma.$transaction(async (tx) => {
      const equipement = await tx.equipement.findUnique({ where: { id: donnees.equipementId } });
      if (!equipement) return "Cet équipement n'existe plus.";

      // RG-02 : disponible = quantité totale - emprunts actifs
      const actifs = await tx.emprunt.count({ where: { equipementId: equipement.id, dateRetour: null } });
      const disponible = equipement.quantiteTotale - actifs;

      // RG-03 et RG-04
      const erreur = validerEmprunt(donnees, disponible);
      if (erreur) return erreur;

      // Un emprunt = une unité; la date d'emprunt est mise automatiquement (now())
      await tx.emprunt.create({
        data: {
          equipementId: equipement.id,
          nomEtudiant: donnees.nomEtudiant.trim(),
          courrielEtudiant: donnees.courrielEtudiant.trim(),
        },
      });
      return null;
    });

    if (message) return { type: "erreur", texte: message };
  } catch {
    return { type: "erreur", texte: "Le prêt n'a pas pu être enregistré." };
  }

  rafraichirPages();
  return { type: "succes", texte: `Prêt enregistré pour ${donnees.nomEtudiant.trim()}.` };
}

export async function retournerEmprunt(id: number): Promise<Resultat> {
  try {
    // RG-05 : on ne met à jour que si le prêt est encore actif (dateRetour vide).
    // Si le prêt est déjà retourné, aucune ligne n'est modifiée.
    const resultat = await prisma.emprunt.updateMany({
      where: { id, dateRetour: null },
      data: { dateRetour: new Date() },
    });
    if (resultat.count === 0) {
      rafraichirPages(); // la page affichait un état périmé : on la met à jour
      return { type: "erreur", texte: "Cet emprunt a déjà été retourné." };
    }
  } catch {
    return { type: "erreur", texte: "Le retour n'a pas pu être enregistré." };
  }

  rafraichirPages();
  return { type: "succes", texte: "Retour enregistré." };
}

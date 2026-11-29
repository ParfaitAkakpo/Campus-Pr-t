"use client";

import { useState, useTransition } from "react";
import type { Equipement } from "@/lib/types";
import { validerEquipement } from "@/lib/regles";

export type DonneesEquipement = {
  nom: string;
  categorie: string;
  description: string | null;
  quantiteTotale: number;
};

type Props = {
  equipementAModifier: Equipement | null; // null = mode ajout
  pretsActifs: number; // pour la règle RG-07 en modification
  onEnregistrer: (donnees: DonneesEquipement) => Promise<boolean>; // true si la base a accepté
  onAnnuler: () => void;
  onErreur: (message: string) => void; // le message est affiché par le parent
};

// Formulaire contrôlé : chaque champ est lié à un état avec useState.
export default function FormulaireEquipement({ equipementAModifier, pretsActifs, onEnregistrer, onAnnuler, onErreur }: Props) {
  const [nom, setNom] = useState(equipementAModifier?.nom ?? "");
  const [categorie, setCategorie] = useState(equipementAModifier?.categorie ?? "");
  const [description, setDescription] = useState(equipementAModifier?.description ?? "");
  const [quantite, setQuantite] = useState(String(equipementAModifier?.quantiteTotale ?? 1));

  const [enCours, startTransition] = useTransition(); // true pendant l'envoi au serveur

  const enModification = equipementAModifier !== null;

  function gererEnvoi(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault(); // empêche le rechargement de la page

    const donnees = {
      nom: nom.trim(),
      categorie: categorie.trim(),
      description: description.trim() === "" ? null : description.trim(),
      quantiteTotale: Number(quantite),
    };

    // Vérification immédiate dans le navigateur (le serveur vérifie encore avant d'écrire)
    const message = validerEquipement(donnees, enModification ? pretsActifs : 0);
    if (message) {
      onErreur(message);
      return;
    }

    startTransition(async () => {
      const reussi = await onEnregistrer(donnees);
      if (reussi && !enModification) {
        // on vide le formulaire après un ajout réussi
        setNom("");
        setCategorie("");
        setDescription("");
        setQuantite("1");
      }
    });
  }

  const champ = "w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200";

  return (
    <form onSubmit={gererEnvoi} noValidate className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-semibold">{enModification ? `Modifier : ${equipementAModifier.nom}` : "Ajouter un équipement"}</h2>

      <label className="flex flex-col gap-1 text-sm">
        Nom *
        <input value={nom} onChange={(e) => setNom(e.target.value)} className={champ} />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Catégorie *
        <input value={categorie} onChange={(e) => setCategorie(e.target.value)} placeholder="ex. Ordinateurs" className={champ} />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Description (facultative)
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={champ} />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Quantité totale * (au moins 1)
        <input type="number" min={1} value={quantite} onChange={(e) => setQuantite(e.target.value)} className={`${champ} w-32`} />
      </label>

      <div className="flex gap-2">
        <button type="submit" disabled={enCours} className="rounded-md bg-blue-700 px-4 py-2 text-white hover:bg-blue-800 disabled:opacity-50">
          {enCours ? "Enregistrement..." : enModification ? "Enregistrer" : "Ajouter"}
        </button>
        {enModification && (
          <button type="button" onClick={onAnnuler} className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-100">
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}

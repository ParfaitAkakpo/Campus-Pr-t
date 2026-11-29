"use client";

import { useState, useTransition } from "react";
import type { Equipement } from "@/lib/types";
import { validerEmprunt } from "@/lib/regles";

type Props = {
  equipements: (Equipement & { disponible: number })[];
  onEmprunter: (donnees: { equipementId: number; nomEtudiant: string; courrielEtudiant: string }) => Promise<boolean>;
  onErreur: (message: string) => void; // le message est affiché par le parent
};

export default function FormulaireEmprunt({ equipements, onEmprunter, onErreur }: Props) {
  const [equipementId, setEquipementId] = useState("");
  const [nomEtudiant, setNomEtudiant] = useState("");
  const [courrielEtudiant, setCourrielEtudiant] = useState("");
  const [enCours, startTransition] = useTransition(); // true pendant l'envoi au serveur

  function gererEnvoi(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();

    const equipement = equipements.find((e) => e.id === Number(equipementId));
    if (!equipement) {
      onErreur("Choisissez un équipement.");
      return;
    }

    // Vérification immédiate dans le navigateur (le serveur vérifie encore avant d'écrire)
    const message = validerEmprunt({ nomEtudiant, courrielEtudiant }, equipement.disponible);
    if (message) {
      onErreur(message);
      return;
    }

    startTransition(async () => {
      const reussi = await onEmprunter({
        equipementId: equipement.id,
        nomEtudiant: nomEtudiant.trim(),
        courrielEtudiant: courrielEtudiant.trim(),
      });
      if (reussi) {
        setNomEtudiant("");
        setCourrielEtudiant("");
      }
    });
  }

  const champ = "w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200";

  return (
    <form onSubmit={gererEnvoi} noValidate className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-semibold">Nouveau prêt</h2>

      <label className="flex flex-col gap-1 text-sm">
        Équipement *
        <select value={equipementId} onChange={(e) => setEquipementId(e.target.value)} className={champ}>
          <option value="">-- Choisir --</option>
          {equipements.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nom} ({e.disponible > 0 ? `${e.disponible} disponible${e.disponible > 1 ? "s" : ""}` : "indisponible"})
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Nom de l&apos;étudiant *
        <input value={nomEtudiant} onChange={(e) => setNomEtudiant(e.target.value)} className={champ} />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Courriel de l&apos;étudiant *
        <input type="email" value={courrielEtudiant} onChange={(e) => setCourrielEtudiant(e.target.value)} placeholder="nom@cegep.ca" className={champ} />
      </label>

      <button type="submit" disabled={enCours} className="self-start rounded-md bg-blue-700 px-4 py-2 text-white hover:bg-blue-800 disabled:opacity-50">
        {enCours ? "Enregistrement..." : "Enregistrer le prêt"}
      </button>
      <p className="text-xs text-gray-500">Un prêt porte sur une seule unité. La date d&apos;emprunt est celle du jour.</p>
    </form>
  );
}

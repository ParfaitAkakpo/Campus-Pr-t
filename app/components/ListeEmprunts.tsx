"use client";

import { useState } from "react";
import type { Emprunt, Equipement } from "@/lib/types";
import { estActif } from "@/lib/regles";

type Props = {
  emprunts: Emprunt[];
  equipements: Equipement[];
  onRetourner: (emprunt: Emprunt) => void;
};

type Filtre = "tous" | "actifs" | "retournes";

export default function ListeEmprunts({ emprunts, equipements, onRetourner }: Props) {
  const [filtre, setFiltre] = useState<Filtre>("tous");

  const empruntsAffiches = emprunts.filter((e) => {
    if (filtre === "actifs") return estActif(e);
    if (filtre === "retournes") return !estActif(e);
    return true;
  });

  function nomEquipement(id: number) {
    return equipements.find((e) => e.id === id)?.nom ?? "Équipement inconnu";
  }

  const boutons: { valeur: Filtre; texte: string }[] = [
    { valeur: "tous", texte: "Tous" },
    { valeur: "actifs", texte: "Actifs" },
    { valeur: "retournes", texte: "Retournés" },
  ];

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Historique des prêts</h2>
        <div className="flex gap-2">
          {boutons.map((b) => (
            <button
              key={b.valeur}
              onClick={() => setFiltre(b.valeur)}
              className={
                b.valeur === filtre
                  ? "rounded-md bg-blue-700 px-3 py-1 text-sm text-white"
                  : "rounded-md border border-gray-300 bg-white px-3 py-1 text-sm hover:bg-gray-100"
              }
            >
              {b.texte}
            </button>
          ))}
        </div>
      </div>

      {empruntsAffiches.length === 0 ? (
        <p className="rounded-md border border-dashed border-gray-300 p-6 text-center text-gray-500">Aucun emprunt à afficher.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {empruntsAffiches.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
              <div>
                <p className="font-medium">{nomEquipement(e.equipementId)}</p>
                <p className="text-sm text-gray-600">
                  {e.nomEtudiant} - {e.courrielEtudiant}
                </p>
                <p className="text-xs text-gray-500">Emprunté le {e.dateEmprunt}</p>
              </div>

              {estActif(e) ? (
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-800">Actif</span>
                  <button onClick={() => onRetourner(e)} className="rounded-md bg-blue-700 px-3 py-1 text-sm text-white hover:bg-blue-800">
                    Retourner
                  </button>
                </div>
              ) : (
                <span className="rounded-full bg-gray-200 px-3 py-1 text-sm text-gray-700">Retourné le {e.dateRetour}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

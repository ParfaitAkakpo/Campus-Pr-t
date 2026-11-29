"use client";

import { useState, useTransition } from "react";
import type { Equipement, EquipementAvecDispo, Resultat } from "@/lib/types";
import { creerEquipement, modifierEquipement, supprimerEquipement } from "../actions";
import CarteEquipement from "./CarteEquipement";
import FormulaireEquipement, { type DonneesEquipement } from "./FormulaireEquipement";
import Message from "./Message";

type Props = {
  equipements: EquipementAvecDispo[]; // lus dans la base par la page (Prisma)
};

export default function GestionEquipements({ equipements }: Props) {
  const [enModification, setEnModification] = useState<Equipement | null>(null);
  const [message, setMessage] = useState<Resultat | null>(null);
  const [enCours, startTransition] = useTransition(); // true pendant qu'une Server Action s'exécute

  // Appelée par le formulaire. Retourne true si l'enregistrement a réussi.
  async function enregistrer(donnees: DonneesEquipement): Promise<boolean> {
    const resultat = enModification
      ? await modifierEquipement(enModification.id, donnees)
      : await creerEquipement(donnees);

    setMessage(resultat);
    if (resultat.type === "succes") setEnModification(null);
    return resultat.type === "succes";
  }

  function supprimer(equipement: Equipement) {
    if (!confirm(`Supprimer « ${equipement.nom} » ?`)) return;
    startTransition(async () => {
      setMessage(await supprimerEquipement(equipement.id));
    });
  }

  const pretsActifs = enModification
    ? (equipements.find((e) => e.id === enModification.id)?.pretsActifs ?? 0)
    : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <div className="flex flex-col gap-4">
        <FormulaireEquipement
          key={enModification?.id ?? "ajout"} // remet le formulaire à zéro quand on change d'équipement
          equipementAModifier={enModification}
          pretsActifs={pretsActifs}
          onEnregistrer={enregistrer}
          onAnnuler={() => setEnModification(null)}
          onErreur={(texte) => setMessage({ type: "erreur", texte })}
        />
        {message && <Message type={message.type} texte={message.texte} />}
      </div>

      {equipements.length === 0 ? (
        <p className="rounded-md border border-dashed border-gray-300 p-6 text-center text-gray-500">
          Aucun équipement enregistré. Ajoutez-en un avec le formulaire.
        </p>
      ) : (
        <div className="grid content-start gap-4 sm:grid-cols-2">
          {equipements.map((e) => (
            <CarteEquipement key={e.id} equipement={e} disponible={e.disponible}>
              <button
                onClick={() => {
                  setEnModification(e);
                  setMessage(null);
                }}
                className="rounded-md border border-amber-400 px-3 py-1 text-sm text-amber-800 hover:bg-amber-50"
              >
                Modifier
              </button>
              <button
                onClick={() => supprimer(e)}
                disabled={enCours}
                className="rounded-md border border-red-400 px-3 py-1 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                Supprimer
              </button>
            </CarteEquipement>
          ))}
        </div>
      )}
    </div>
  );
}

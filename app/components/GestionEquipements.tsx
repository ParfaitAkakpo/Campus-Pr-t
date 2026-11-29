"use client";

import { useState } from "react";
import type { Equipement, Emprunt } from "@/lib/types";
import { calculerDisponibilite, compterActifs, peutSupprimer } from "@/lib/regles";
import CarteEquipement from "./CarteEquipement";
import FormulaireEquipement, { type DonneesEquipement } from "./FormulaireEquipement";
import Message from "./Message";

type Props = {
  equipementsInitiaux: Equipement[];
  emprunts: Emprunt[];
};

// Séance 1 : la liste est gardée dans l'état local (pas encore de base de données).
export default function GestionEquipements({ equipementsInitiaux, emprunts }: Props) {
  const [equipements, setEquipements] = useState(equipementsInitiaux);
  const [enModification, setEnModification] = useState<Equipement | null>(null);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);

  function enregistrer(donnees: DonneesEquipement) {
    if (enModification) {
      setEquipements(equipements.map((e) => (e.id === enModification.id ? { ...e, ...donnees } : e)));
      setMessage({ type: "succes", texte: `« ${donnees.nom} » a été modifié.` });
      setEnModification(null);
    } else {
      const nouvelId = Math.max(0, ...equipements.map((e) => e.id)) + 1;
      setEquipements([...equipements, { id: nouvelId, ...donnees }]);
      setMessage({ type: "succes", texte: `« ${donnees.nom} » a été ajouté.` });
    }
  }

  function supprimer(equipement: Equipement) {
    if (!peutSupprimer(equipement.id, emprunts)) {
      setMessage({ type: "erreur", texte: `Impossible de supprimer « ${equipement.nom} » : il a un historique de prêts.` });
      return;
    }
    if (!confirm(`Supprimer « ${equipement.nom} » ?`)) return;
    setEquipements(equipements.filter((e) => e.id !== equipement.id));
    setMessage({ type: "succes", texte: `« ${equipement.nom} » a été supprimé.` });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <div className="flex flex-col gap-4">
        <FormulaireEquipement
          key={enModification?.id ?? "ajout"} // remet le formulaire à zéro quand on change d'équipement
          equipementAModifier={enModification}
          pretsActifs={enModification ? compterActifs(enModification.id, emprunts) : 0}
          onEnregistrer={enregistrer}
          onAnnuler={() => setEnModification(null)}
          onErreur={(texte) => setMessage({ type: "erreur", texte })}
        />
        {message && <Message type={message.type} texte={message.texte} />}
      </div>

      {equipements.length === 0 ? (
        <p className="text-gray-500">Aucun équipement enregistré.</p>
      ) : (
        <div className="grid content-start gap-4 sm:grid-cols-2">
          {equipements.map((e) => (
            <CarteEquipement key={e.id} equipement={e} disponible={calculerDisponibilite(e, emprunts)}>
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
                className="rounded-md border border-red-400 px-3 py-1 text-sm text-red-700 hover:bg-red-50"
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

"use client";

import { useState, useTransition } from "react";
import type { EmpruntAvecEquipement, EquipementAvecDispo, Resultat } from "@/lib/types";
import { creerEmprunt, retournerEmprunt } from "../actions";
import FormulaireEmprunt from "./FormulaireEmprunt";
import ListeEmprunts from "./ListeEmprunts";
import Message from "./Message";

type Props = {
  equipements: EquipementAvecDispo[]; // disponibilité calculée par la page à partir de la base
  emprunts: EmpruntAvecEquipement[];
};

export default function GestionEmprunts({ equipements, emprunts }: Props) {
  const [message, setMessage] = useState<Resultat | null>(null);
  const [enCours, startTransition] = useTransition();

  // Appelée par le formulaire. Retourne true si le prêt a été enregistré.
  async function emprunter(donnees: { equipementId: number; nomEtudiant: string; courrielEtudiant: string }) {
    const resultat = await creerEmprunt(donnees);
    setMessage(resultat);
    return resultat.type === "succes";
  }

  function retourner(emprunt: EmpruntAvecEquipement) {
    startTransition(async () => {
      const resultat = await retournerEmprunt(emprunt.id);
      setMessage(
        resultat.type === "succes"
          ? { type: "succes", texte: `Retour enregistré pour ${emprunt.nomEtudiant} (${emprunt.equipement.nom}).` }
          : resultat
      );
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <div className="flex flex-col gap-4">
        <FormulaireEmprunt
          equipements={equipements}
          onEmprunter={emprunter}
          onErreur={(texte) => setMessage({ type: "erreur", texte })}
        />
        {message && <Message type={message.type} texte={message.texte} />}
      </div>
      <ListeEmprunts emprunts={emprunts} enCours={enCours} onRetourner={retourner} />
    </div>
  );
}

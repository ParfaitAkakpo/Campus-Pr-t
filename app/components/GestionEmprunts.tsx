"use client";

import { useState } from "react";
import type { Emprunt, Equipement } from "@/lib/types";
import { aujourdhui, calculerDisponibilite, estActif } from "@/lib/regles";
import FormulaireEmprunt from "./FormulaireEmprunt";
import ListeEmprunts from "./ListeEmprunts";
import Message from "./Message";

type Props = {
  equipements: Equipement[];
  empruntsInitiaux: Emprunt[];
};

// Séance 1 : les emprunts sont gardés dans l'état local (pas encore de base de données).
export default function GestionEmprunts({ equipements, empruntsInitiaux }: Props) {
  const [emprunts, setEmprunts] = useState(empruntsInitiaux);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);

  // La disponibilité est recalculée à chaque affichage (RG-02).
  const equipementsAvecDispo = equipements.map((e) => ({ ...e, disponible: calculerDisponibilite(e, emprunts) }));

  function emprunter(donnees: { equipementId: number; nomEtudiant: string; courrielEtudiant: string }) {
    const nouvelId = Math.max(0, ...emprunts.map((e) => e.id)) + 1;
    const nouveau: Emprunt = { id: nouvelId, ...donnees, dateEmprunt: aujourdhui(), dateRetour: null };
    setEmprunts([nouveau, ...emprunts]);
    setMessage({ type: "succes", texte: `Prêt enregistré pour ${donnees.nomEtudiant}.` });
  }

  function retourner(emprunt: Emprunt) {
    // RG-05 : un emprunt déjà retourné ne peut pas l'être une deuxième fois
    if (!estActif(emprunt)) {
      setMessage({ type: "erreur", texte: "Cet emprunt a déjà été retourné." });
      return;
    }
    setEmprunts(emprunts.map((e) => (e.id === emprunt.id ? { ...e, dateRetour: aujourdhui() } : e)));
    setMessage({ type: "succes", texte: `Retour enregistré pour ${emprunt.nomEtudiant}.` });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <div className="flex flex-col gap-4">
        <FormulaireEmprunt
          equipements={equipementsAvecDispo}
          onEmprunter={emprunter}
          onErreur={(texte) => setMessage({ type: "erreur", texte })}
        />
        {message && <Message type={message.type} texte={message.texte} />}
      </div>
      <ListeEmprunts emprunts={emprunts} equipements={equipements} onRetourner={retourner} />
    </div>
  );
}

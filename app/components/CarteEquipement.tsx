import type { ReactNode } from "react";
import type { Equipement } from "@/lib/types";
import IndicateurDisponibilite from "./IndicateurDisponibilite";

type Props = {
  equipement: Equipement;
  disponible: number;
  children?: ReactNode; // boutons d'action (utilisés dans la page de gestion)
};

// Carte réutilisée dans le catalogue et dans la gestion des équipements.
export default function CarteEquipement({ equipement, disponible, children }: Props) {
  return (
    <article className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <h3 className="text-lg font-semibold text-gray-900">{equipement.nom}</h3>
      <p className="text-sm text-gray-500">{equipement.categorie}</p>
      {equipement.description && <p className="text-sm text-gray-700">{equipement.description}</p>}
      <div className="mt-auto pt-2">
        <IndicateurDisponibilite disponible={disponible} total={equipement.quantiteTotale} />
      </div>
      {children && <div className="flex gap-2 pt-2">{children}</div>}
    </article>
  );
}

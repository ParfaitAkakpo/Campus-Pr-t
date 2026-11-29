"use client";

import { useState } from "react";
import type { Equipement } from "@/lib/types";
import CarteEquipement from "./CarteEquipement";

type Props = {
  equipements: (Equipement & { disponible: number })[];
};

// Liste du catalogue avec un filtre par catégorie (état local).
export default function Catalogue({ equipements }: Props) {
  const [categorie, setCategorie] = useState("Toutes");

  // Liste des catégories, sans doublons
  const categories = ["Toutes", ...new Set(equipements.map((e) => e.categorie))];

  const equipementsAffiches =
    categorie === "Toutes" ? equipements : equipements.filter((e) => e.categorie === categorie);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategorie(c)}
            className={
              c === categorie
                ? "rounded-md bg-blue-700 px-4 py-2 text-sm text-white"
                : "rounded-md border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100"
            }
          >
            {c}
          </button>
        ))}
      </div>

      {equipementsAffiches.length === 0 ? (
        <p className="rounded-md border border-dashed border-gray-300 p-6 text-center text-gray-500">
          Aucun équipement dans cette catégorie.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {equipementsAffiches.map((e) => (
            <CarteEquipement key={e.id} equipement={e} disponible={e.disponible} />
          ))}
        </div>
      )}
    </div>
  );
}

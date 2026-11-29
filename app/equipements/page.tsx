import type { Metadata } from "next";
import { emprunts, equipements } from "@/lib/donnees";
import GestionEquipements from "../components/GestionEquipements";

export const metadata: Metadata = { title: "Équipements - CampusPrêt" };

export default function PageEquipements() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion des équipements</h1>
        <p className="mt-2 text-gray-600">Ajoutez, modifiez ou supprimez le matériel du service de prêt.</p>
      </div>
      <GestionEquipements equipementsInitiaux={equipements} emprunts={emprunts} />
    </div>
  );
}

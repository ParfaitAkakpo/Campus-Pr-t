import type { Metadata } from "next";
import { emprunts, equipements } from "@/lib/donnees";
import GestionEmprunts from "../components/GestionEmprunts";

export const metadata: Metadata = { title: "Emprunts - CampusPrêt" };

export default function PageEmprunts() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion des emprunts</h1>
        <p className="mt-2 text-gray-600">Enregistrez un prêt, consultez l&apos;historique et enregistrez les retours.</p>
      </div>
      <GestionEmprunts equipements={equipements} empruntsInitiaux={emprunts} />
    </div>
  );
}

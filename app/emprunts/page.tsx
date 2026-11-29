import type { Metadata } from "next";
import { lireEmprunts, lireEquipements } from "@/lib/requetes";
import GestionEmprunts from "../components/GestionEmprunts";

export const metadata: Metadata = { title: "Emprunts - CampusPrêt" };
export const dynamic = "force-dynamic";

export default async function PageEmprunts() {
  const [equipements, emprunts] = await Promise.all([lireEquipements(), lireEmprunts()]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion des emprunts</h1>
        <p className="mt-2 text-gray-600">Enregistrez un prêt, consultez l&apos;historique et enregistrez les retours.</p>
      </div>
      <GestionEmprunts equipements={equipements} emprunts={emprunts} />
    </div>
  );
}

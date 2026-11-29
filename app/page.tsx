import { lireEquipements } from "@/lib/requetes";
import Catalogue from "./components/Catalogue";

// Les données changent souvent : la page est recalculée à chaque visite
export const dynamic = "force-dynamic";

// Accueil / catalogue : composant serveur qui lit la base avec Prisma,
// puis passe les données en props au composant client Catalogue.
export default async function Accueil() {
  const equipements = await lireEquipements();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Catalogue du matériel</h1>
        <p className="mt-2 text-gray-600">
          Consultez le matériel informatique offert par le service de prêt et sa disponibilité.
        </p>
      </div>
      <Catalogue equipements={equipements} />
    </div>
  );
}

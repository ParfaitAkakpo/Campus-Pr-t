import { lireEquipements } from "@/lib/requetes";
import Bienvenue from "./components/Bienvenue";
import Catalogue from "./components/Catalogue";

// Les données changent souvent : la page est recalculée à chaque visite
export const dynamic = "force-dynamic";

// Accueil / catalogue : composant serveur qui lit la base avec Prisma,
// puis passe les données en props au bandeau d'accueil et au composant client Catalogue.
export default async function Accueil() {
  const equipements = await lireEquipements();

  return (
    <div className="flex flex-col gap-8">
      <Bienvenue equipements={equipements} />
      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-2xl font-bold">Catalogue du matériel</h2>
          <p className="mt-1 text-gray-600">Filtrez par catégorie pour trouver un appareil.</p>
        </div>
        <Catalogue equipements={equipements} />
      </section>
    </div>
  );
}

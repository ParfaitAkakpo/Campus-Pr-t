import { emprunts, equipements } from "@/lib/donnees";
import { calculerDisponibilite } from "@/lib/regles";
import Catalogue from "./components/Catalogue";

// Accueil / catalogue : composant serveur qui prépare les données,
// puis les passe en props au composant client Catalogue.
export default function Accueil() {
  const equipementsAvecDispo = equipements.map((e) => ({
    ...e,
    disponible: calculerDisponibilite(e, emprunts),
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Catalogue du matériel</h1>
        <p className="mt-2 text-gray-600">
          Consultez le matériel informatique offert par le service de prêt et sa disponibilité.
        </p>
      </div>
      <Catalogue equipements={equipementsAvecDispo} />
    </div>
  );
}

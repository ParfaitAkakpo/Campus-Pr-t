import Link from "next/link";
import type { EquipementAvecDispo } from "@/lib/types";

// Bandeau d'accueil : présente le service et résume l'état du matériel.
// Les chiffres sont calculés à partir des équipements déjà lus par la page.
type Props = {
  equipements: EquipementAvecDispo[];
};

export default function Bienvenue({ equipements }: Props) {
  const totalUnites = equipements.reduce((somme, e) => somme + e.quantiteTotale, 0);
  const unitesDisponibles = equipements.reduce((somme, e) => somme + e.disponible, 0);
  const pretsEnCours = equipements.reduce((somme, e) => somme + e.pretsActifs, 0);

  const chiffres = [
    { valeur: equipements.length, texte: equipements.length > 1 ? "équipements" : "équipement" },
    { valeur: `${unitesDisponibles} / ${totalUnites}`, texte: "unités disponibles" },
    { valeur: pretsEnCours, texte: pretsEnCours > 1 ? "prêts en cours" : "prêt en cours" },
  ];

  return (
    <section className="rounded-xl bg-blue-900 p-6 text-white shadow-sm sm:p-8">
      <h1 className="text-3xl font-bold">Bienvenue sur CampusPrêt</h1>
      <p className="mt-2 max-w-2xl text-blue-100">
        Le service de prêt du cégep met du matériel informatique à la disposition des étudiants. Consultez le catalogue
        ci-dessous pour voir ce qui est disponible en ce moment.
      </p>

      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        {chiffres.map((c) => (
          <div key={c.texte} className="rounded-lg bg-white/10 p-4">
            <dt className="text-sm text-blue-100">{c.texte}</dt>
            <dd className="text-2xl font-bold">{c.valeur}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/emprunts" className="rounded-md bg-white px-4 py-2 font-medium text-blue-900 hover:bg-blue-50">
          Enregistrer un prêt
        </Link>
        <Link href="/equipements" className="rounded-md border border-white/60 px-4 py-2 font-medium hover:bg-white/10">
          Gérer les équipements
        </Link>
      </div>
    </section>
  );
}

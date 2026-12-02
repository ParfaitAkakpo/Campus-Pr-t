import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Base de données - CampusPrêt",
  robots: { index: false }, // page de vérification : pas de référencement
};

// Relue à chaque visite : on voit toujours l'état actuel de la base
export const dynamic = "force-dynamic";

// Page en lecture seule : affiche les tables telles qu'elles sont dans la base PostgreSQL hébergée.
// Elle sert à montrer que les données sont bien stockées dans la base en ligne.
export default async function PageBase() {
  const [equipements, emprunts] = await Promise.all([
    prisma.equipement.findMany({ orderBy: { id: "asc" } }),
    prisma.emprunt.findMany({ orderBy: { id: "asc" } }),
  ]);

  // Seulement le nom du serveur, jamais l'adresse complète (elle contient le mot de passe)
  let serveur = "inconnu";
  try {
    serveur = new URL(process.env.DATABASE_URL ?? "").hostname;
  } catch {}

  const date = (d: Date | null) => (d ? d.toISOString().replace("T", " ").slice(0, 19) + " UTC" : "NULL");
  const cellule = "border border-gray-200 px-3 py-1.5 text-left";

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold">Base de données</h1>
        <p className="mt-2 text-gray-600">
          Contenu actuel des tables, lu directement dans la base PostgreSQL hébergée (Prisma Postgres) au moment de
          l&apos;affichage. Page en lecture seule.
        </p>
        <p className="mt-2 text-sm">
          <span className="font-semibold">Serveur :</span> <code className="rounded bg-gray-100 px-1">{serveur}</code>
          {"  •  "}
          <span className="font-semibold">Lu le :</span> {date(new Date())}
        </p>
      </div>

      <section>
        <h2 className="mb-3 text-xl font-semibold">
          Table Equipement <span className="text-base font-normal text-gray-500">({equipements.length} lignes)</span>
        </h2>
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full border-collapse font-mono text-sm">
            <thead className="bg-gray-100">
              <tr>
                {["id", "nom", "categorie", "description", "quantiteTotale"].map((c) => (
                  <th key={c} className={cellule}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {equipements.map((e) => (
                <tr key={e.id}>
                  <td className={cellule}>{e.id}</td>
                  <td className={cellule}>{e.nom}</td>
                  <td className={cellule}>{e.categorie}</td>
                  <td className={cellule}>{e.description ?? "NULL"}</td>
                  <td className={cellule}>{e.quantiteTotale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">
          Table Emprunt <span className="text-base font-normal text-gray-500">({emprunts.length} lignes)</span>
        </h2>
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full border-collapse font-mono text-sm">
            <thead className="bg-gray-100">
              <tr>
                {["id", "nomEtudiant", "courrielEtudiant", "dateEmprunt", "dateRetour", "equipementId"].map((c) => (
                  <th key={c} className={cellule}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {emprunts.map((e) => (
                <tr key={e.id}>
                  <td className={cellule}>{e.id}</td>
                  <td className={cellule}>{e.nomEtudiant}</td>
                  <td className={cellule}>{e.courrielEtudiant}</td>
                  <td className={cellule}>{date(e.dateEmprunt)}</td>
                  <td className={cellule}>{date(e.dateRetour)}</td>
                  <td className={cellule}>{e.equipementId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-gray-500">dateRetour = NULL : le prêt est encore actif.</p>
      </section>
    </div>
  );
}

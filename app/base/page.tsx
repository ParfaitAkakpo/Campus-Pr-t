import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Base de données - CampusPrêt",
  robots: { index: false }, // page de vérification : pas de référencement
};

// Relue à chaque visite : on voit toujours l'état actuel de la base
export const dynamic = "force-dynamic";

type Colonne = {
  table_name: string;
  column_name: string;
  data_type: string;
  is_nullable: "YES" | "NO";
  column_default: string | null;
};

type Cle = {
  constraint_type: "PRIMARY KEY" | "FOREIGN KEY";
  constraint_name: string;
  table_name: string;
  column_name: string;
  ref_table: string | null;
  ref_column: string | null;
  delete_rule: string | null;
  update_rule: string | null;
};

type Migration = { migration_name: string; finished_at: Date | null };

const TABLES = ["Equipement", "Emprunt"];

// Page en lecture seule : montre le schéma et le contenu des tables tels qu'ils sont
// dans la base PostgreSQL hébergée. Le schéma est lu dans le catalogue de PostgreSQL
// (information_schema), pas recopié depuis le code.
export default async function PageBase() {
  const [colonnes, cles, migrations, equipements, emprunts] = await Promise.all([
    prisma.$queryRaw<Colonne[]>`
      SELECT table_name, column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name IN ('Equipement', 'Emprunt')
      ORDER BY table_name, ordinal_position`,
    prisma.$queryRaw<Cle[]>`
      SELECT tc.constraint_type, tc.constraint_name, tc.table_name, kcu.column_name,
             ccu.table_name AS ref_table, ccu.column_name AS ref_column, rc.delete_rule, rc.update_rule
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu
        ON kcu.constraint_name = tc.constraint_name AND kcu.table_schema = tc.table_schema
      LEFT JOIN information_schema.referential_constraints rc
        ON rc.constraint_name = tc.constraint_name AND rc.constraint_schema = tc.table_schema
      LEFT JOIN information_schema.constraint_column_usage ccu
        ON ccu.constraint_name = tc.constraint_name AND ccu.table_schema = tc.table_schema
       AND tc.constraint_type = 'FOREIGN KEY'
      WHERE tc.table_schema = 'public' AND tc.table_name IN ('Equipement', 'Emprunt')
        AND tc.constraint_type IN ('PRIMARY KEY', 'FOREIGN KEY')`,
    prisma.$queryRaw<Migration[]>`SELECT migration_name, finished_at FROM _prisma_migrations ORDER BY finished_at`,
    prisma.equipement.findMany({ orderBy: { id: "asc" } }),
    prisma.emprunt.findMany({ orderBy: { id: "asc" } }),
  ]);

  // Seulement le nom du serveur, jamais l'adresse complète (elle contient le mot de passe)
  let serveur = "inconnu";
  try {
    serveur = new URL(process.env.DATABASE_URL ?? "").hostname;
  } catch {}

  const date = (d: Date | null) => (d ? d.toISOString().replace("T", " ").slice(0, 19) + " UTC" : "NULL");
  const estPK = (table: string, col: string) =>
    cles.some((c) => c.constraint_type === "PRIMARY KEY" && c.table_name === table && c.column_name === col);
  const estFK = (table: string, col: string) =>
    cles.some((c) => c.constraint_type === "FOREIGN KEY" && c.table_name === table && c.column_name === col);
  const relations = cles.filter((c) => c.constraint_type === "FOREIGN KEY");
  const cellule = "border border-gray-200 px-3 py-1.5 text-left";

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="text-3xl font-bold">Base de données</h1>
        <p className="mt-2 text-gray-600">
          Schéma et contenu actuels de la base PostgreSQL hébergée (Prisma Postgres), lus au moment de l&apos;affichage.
          Page en lecture seule.
        </p>
        <p className="mt-2 text-sm">
          <span className="font-semibold">Serveur :</span> <code className="rounded bg-gray-100 px-1">{serveur}</code>
          {"  •  "}
          <span className="font-semibold">Lu le :</span> {date(new Date())}
        </p>
      </div>

      {/* ---------- Schéma ---------- */}
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">1. Schéma et relation</h2>

        {/* Diagramme : les deux tables et la relation 1 → n */}
        <div className="grid items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
          {TABLES.map((table, i) => (
            <div key={table} className={i === 1 ? "lg:order-3" : ""}>
              <div className="overflow-hidden rounded-lg border-2 border-blue-900 bg-white">
                <p className="bg-blue-900 px-4 py-2 text-center font-bold text-white">{table}</p>
                <ul className="divide-y divide-gray-100 font-mono text-sm">
                  {colonnes
                    .filter((c) => c.table_name === table)
                    .map((c) => (
                      <li key={c.column_name} className="flex justify-between gap-3 px-4 py-1.5">
                        <span className={estFK(table, c.column_name) ? "font-bold text-blue-900" : ""}>
                          {estPK(table, c.column_name) && <span className="mr-1 rounded bg-amber-100 px-1 text-xs text-amber-800">PK</span>}
                          {estFK(table, c.column_name) && <span className="mr-1 rounded bg-blue-100 px-1 text-xs text-blue-800">FK</span>}
                          {c.column_name}
                        </span>
                        <span className="text-gray-500">
                          {c.data_type.replace("timestamp without time zone", "timestamp")}
                          {c.is_nullable === "YES" ? " (null)" : ""}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          ))}

          <div className="text-center lg:order-2">
            <p className="text-lg font-bold">1 ──────── n</p>
            <p className="text-sm text-gray-600">un équipement a plusieurs emprunts</p>
            {relations.map((r) => (
              <p key={r.constraint_name} className="mt-1 font-mono text-xs text-gray-500">
                {r.table_name}.{r.column_name} → {r.ref_table}.{r.ref_column}
                <br />
                ON DELETE {r.delete_rule}
              </p>
            ))}
          </div>
        </div>

        {/* Détail des colonnes */}
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full border-collapse font-mono text-sm">
            <thead className="bg-gray-100">
              <tr>
                {["table", "colonne", "type PostgreSQL", "obligatoire", "valeur par défaut", "clé"].map((t) => (
                  <th key={t} className={cellule}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {colonnes.map((c) => (
                <tr key={c.table_name + c.column_name}>
                  <td className={cellule}>{c.table_name}</td>
                  <td className={cellule}>{c.column_name}</td>
                  <td className={cellule}>{c.data_type}</td>
                  <td className={cellule}>{c.is_nullable === "NO" ? "oui" : "non"}</td>
                  <td className={cellule}>{c.column_default ?? ""}</td>
                  <td className={cellule}>
                    {estPK(c.table_name, c.column_name) ? "clé primaire" : estFK(c.table_name, c.column_name) ? "clé étrangère" : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Contraintes de relation */}
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full border-collapse font-mono text-sm">
            <thead className="bg-gray-100">
              <tr>
                {["contrainte", "colonne", "référence", "à la suppression", "à la modification"].map((t) => (
                  <th key={t} className={cellule}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {relations.map((r) => (
                <tr key={r.constraint_name}>
                  <td className={cellule}>{r.constraint_name}</td>
                  <td className={cellule}>{r.table_name}.{r.column_name}</td>
                  <td className={cellule}>{r.ref_table}.{r.ref_column}</td>
                  <td className={cellule}>{r.delete_rule}</td>
                  <td className={cellule}>{r.update_rule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-gray-600">
          ON DELETE RESTRICT : la base refuse de supprimer un équipement qui a des emprunts (règle RG-06).
          Migrations appliquées :{" "}
          {migrations.map((m) => (
            <code key={m.migration_name} className="rounded bg-gray-100 px-1">
              {m.migration_name}
            </code>
          ))}
        </p>
      </section>

      {/* ---------- Contenu ---------- */}
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">2. Contenu des tables</h2>

        <div>
          <h3 className="mb-2 text-lg font-semibold">
            Equipement <span className="text-base font-normal text-gray-500">({equipements.length} lignes)</span>
          </h3>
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
        </div>

        <div>
          <h3 className="mb-2 text-lg font-semibold">
            Emprunt <span className="text-base font-normal text-gray-500">({emprunts.length} lignes)</span>
          </h3>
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
          <p className="mt-2 text-sm text-gray-500">
            dateRetour = NULL : le prêt est encore actif. equipementId renvoie à l&apos;id de la table Equipement.
          </p>
        </div>
      </section>
    </div>
  );
}

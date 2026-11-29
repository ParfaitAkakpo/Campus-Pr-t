import Link from "next/link";

// Barre de navigation affichée sur toutes les pages (placée dans layout.tsx).
const liens = [
  { href: "/", texte: "Catalogue" },
  { href: "/equipements", texte: "Équipements" },
  { href: "/emprunts", texte: "Emprunts" },
  { href: "/apropos", texte: "À propos" },
];

export default function Navigation() {
  return (
    <header className="bg-blue-900 text-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="text-xl font-bold">
          CampusPrêt
        </Link>
        <ul className="flex flex-wrap gap-4">
          {liens.map((lien) => (
            <li key={lien.href}>
              <Link href={lien.href} className="hover:underline">
                {lien.texte}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

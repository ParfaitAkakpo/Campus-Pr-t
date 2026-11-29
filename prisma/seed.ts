// Données de départ : quelques équipements et emprunts pour tester le site.
// Commande : npx prisma db seed --config prisma7.config.ts
import { prisma } from "../lib/prisma";

async function main() {
  // On repart d'une base vide (les emprunts d'abord, à cause de la clé étrangère)
  await prisma.emprunt.deleteMany();
  await prisma.equipement.deleteMany();

  const dell = await prisma.equipement.create({
    data: { nom: "Portable Dell Latitude", categorie: "Ordinateurs", description: "Écran 14 pouces, Windows 11", quantiteTotale: 5 },
  });
  const ipad = await prisma.equipement.create({
    data: { nom: "iPad 10e génération", categorie: "Tablettes", description: "Avec étui et chargeur", quantiteTotale: 1 },
  });
  const projecteur = await prisma.equipement.create({
    data: { nom: "Projecteur Epson", categorie: "Projecteurs", quantiteTotale: 2 },
  });
  await prisma.equipement.create({
    data: { nom: "Casque d'écoute Logitech", categorie: "Accessoires", description: "Avec micro", quantiteTotale: 8 },
  });
  await prisma.equipement.create({
    data: { nom: "MacBook Air", categorie: "Ordinateurs", description: "Puce M2", quantiteTotale: 2 },
  });

  await prisma.emprunt.createMany({
    data: [
      { nomEtudiant: "Léa Morin", courrielEtudiant: "lea.morin@cegep.ca", equipementId: dell.id },
      { nomEtudiant: "Sam Tremblay", courrielEtudiant: "sam.tremblay@cegep.ca", equipementId: ipad.id, dateRetour: new Date() },
      { nomEtudiant: "Noah Gagnon", courrielEtudiant: "noah.gagnon@cegep.ca", equipementId: ipad.id },
      { nomEtudiant: "Emma Roy", courrielEtudiant: "emma.roy@cegep.ca", equipementId: projecteur.id },
    ],
  });

  console.log("Données de départ ajoutées.");
}

main()
  .catch((erreur) => {
    console.error(erreur);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

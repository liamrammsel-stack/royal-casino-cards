# Royal Casino Cards

Projet Next.js + PostgreSQL : jeu de cartes stratégique à thème casino, avec monnaie strictement virtuelle.

## État du dépôt
Ce dépôt contient le socle technique et l'interface d'accueil. Ce n'est pas encore la version complète jouable : authentification sécurisée, coffre journalier, moteur de duel, matchmaking, administration fonctionnelle, tests et déploiement restent à intégrer.

## Pré-requis
- Node.js 20+
- PostgreSQL

## Démarrage local
1. Copier `.env.example` vers `.env`.
2. Renseigner `DATABASE_URL`, `SUPERADMIN_EMAIL` et un mot de passe propriétaire long et unique.
3. Exécuter :
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npm run dev
   ```
4. Ouvrir http://localhost:3000.

## Sécurité
- Ne jamais committer le fichier `.env`, les mots de passe ou les clés.
- Le dépôt a actuellement une visibilité publique : passe-le en **Private** dans Settings > General > Change repository visibility si tu souhaites garder le code confidentiel.
- Ne pas connecter de service de paiement ni accepter de dépôts/retraits d'argent réel dans ce prototype.
- L'économie de jeu prévue est virtuelle, sans conversion en argent réel.

## Suite du développement
Ajouter les flux d'inscription/connexion avec sessions sécurisées, attribution exclusive du rôle SUPER_ADMIN au compte propriétaire configuré, coffre 24 h transactionnel, inventaire de cartes, parties et journal d'audit. Ajouter tests et protections avant toute mise en ligne publique.

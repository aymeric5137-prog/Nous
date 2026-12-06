# Mind & Days — La vie, en harmonie

Prototype 0.1 : Worker, interface mobile, comptes vérifiés par email, invitations privées, modules batteries/émotions/journal/messages/planning/tâches/souvenirs/projets/bilan, photos R2.

## Déploiement de test
Dans Cloudflare, connecter le Worker existant **nous** à ce dépôt, branche **main**, racine **/**.
Commande de build : `npm run check`. Commande de déploiement : `npm run deploy`.
Le script recherche la base D1 existante **nous-db**, applique les migrations et publie le Worker. Il refuse de continuer si la base est absente. Le bucket R2 doit être **nous-photos** et privé. Le jeton de build doit autoriser D1 (lecture et écriture/migrations), R2, Workers et le domaine.
Cloudflare Email Service doit autoriser l'envoi depuis **noreply@aftech.app** vers les destinataires. Ne pas modifier les MX Zoho ou les autres applications.
Ne jamais déposer de clés ou tokens dans GitHub.

## État
Prototype non audité et non testé en production. À tester avec deux comptes fictifs avant de déposer des données personnelles.
À compléter avant ouverture publique : séparation du couple et récupération/export/suppression de données, validation plus stricte des champs, édition des entrées, tâches structurées, pagination, synchronisation en direct, notifications, tests d'accès croisés, protection anti-abus et audit de sécurité. Les données privées sont isolées par les contrôles serveur ; pas de chiffrement de bout en bout.

## Relance du premier build
Une fois le dépôt connecté au Worker existant, un nouveau commit sur `main` déclenche le build Cloudflare. Si le site affiche encore Hello World, vérifier Deployments > View Build History et consulter les logs du build avant de modifier les ressources.

## Domaine public
Adresse officielle : **https://mind-days.aftech.app**. Le Worker conserve son nom `nous`, sa base `nous-db`, son bucket `nous-photos` et ses liaisons serveur. L’ancien domaine `https://nous.aftech.app` est conservé uniquement pour rediriger les liens GET/HEAD vers le nouveau domaine (308). Les utilisateurs doivent se reconnecter, réinstaller la PWA et réactiver les notifications sur la nouvelle origine ; les données serveur restent inchangées.

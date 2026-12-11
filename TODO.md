# À faire

- [ ] Confirmer que le build V0.2 est vert et télécharger l'artefact APK ; installer et tester sur téléphone.
- [ ] Vérifier connexion et déconnexion, affichage des sept thèmes et contraste nuit, navigation, retour système, largeur et tailles de texte.
- [ ] Tester sur compte dédié les écritures agenda, permissions du partenaire, repas et panier, ressenti et messagerie. Aucun test destructif sur les comptes réels.
- [ ] Porter les filtres alimentaires et ingrédients complets, puis les courses et réserves interactives.
- [ ] Porter le moteur Maison (récurrences/occurrences, affectations), Conseil et projets.
- [ ] Porter les calendriers associés, dates d'anniversaire et rappels, cycle avec consentement.
- [ ] Porter le profil, modules santé, journal, personnalisation, Safe Place sécurisé et médias.
- [ ] Porter notifications natives et gestion des sessions sécurisées. Tester synchronisation, hors ligne et erreurs de réseau.
- [ ] Configurer la signature Android permanente de bêta via un secret sécurisé, sans la déposer dans GitHub. Préparer iOS et les mises à jour.
- [ ] Comparer écran par écran avec le site et valider la parité avant production.


## Mise à jour V0.3
- [x] Confirmer la compilation V0.2 et identifier l'artefact.
- [x] Porter les actions de base courses, réserves, relais et checklist des tâches déjà configurées, ainsi que le suivi privé périodes/symptômes et le consentement au partage.
- [ ] Confirmer compilation V0.3, tests sur compte dédié (notamment cycle, consentement révoqué, échéances Maison, modification d'un menu, dates et quantités).
- [ ] Terminer les modules mentionnés ci-dessus : parité graphique et fonctionnelle complète, configuration et prédictions du cycle, catégories produits, préférences alimentaires, Maison complète, calendrier, Safe Place, notifications, médias, iOS et signature stable.


## Retour V0.4
- [x] Confirmer le build V0.3 et son artefact.
- [x] Remplacer l'icône Flutter par le logo officiel et intégrer l'inscription native, récupération et renvoi du lien.
- [ ] Confirmer build V0.4 et tester l'icône Android, l'inscription, la vérification email et la connexion sur compte de test.


## V0.5
- [x] Confirmer l’artefact V0.4 et intégrer stockage sécurisé de session et météo GPS/commune.
- [x] Préparer client et serveur FCM sur branches isolées.
- [ ] Confirmer compilation V0.5, tester fermeture/redémarrage, expiration/401, déconnexion, panne réseau, autorisations GPS et météo sur téléphone.
- [ ] Configurer projet Firebase, secret GitHub client et secret Cloudflare serveur ; rebaser `native-push-server-preview`, valider migration et déployer après accord. Tester push en arrière-plan sur deux comptes dédiés.

- [ ] Flutter 0.6 : valider workflow, APK sur téléphone, API V25, confidentialité à deux comptes, port des détails avancés et budgets, Safe Place, outils, anti-gaspi, vide-tête et autres fonctions ; notifications FCM réelles et iOS.


## Parité Android V27
- [x] Audit statique des routes, contrats et écrans ; voir ANDROID_PARITY.md.
- [x] Ajouter les parcours de base compte/anniversaires/conseil/sommeil/notes/bonheurs.
- [ ] Confirmer build V0.7 et tester les parcours natifs sur deux comptes dédiés.
- [ ] Porter les routes manquantes fridgeideas, tools, portrait ; Safe Place sécurisé et consentements ; vide-tête et médias ; compléter maison, recettes, planning, budget, réglages et illustrations. Vérifier tous les parcours de bout en bout avant annonce de parité.
- [ ] Confirmer déploiement Cloudflare et migration distante, tester notification en arrière-plan.


## Distribution Play Store
- [x] Clé d'importation créée localement et secrets renseignés selon confirmation utilisateur.
- [x] Workflow AAB signé créé sur flutter-android-preview.
- [x] Diagnostiquer l’échec 48551024440 et confirmer la compilation et la signature dans 48777106187.
- [ ] Importer manuellement l'AAB en test interne avec Play App Signing, après validation utilisateur ; ne pas publier en production sans accord.
- [ ] Tester sur téléphone, poursuivre parité, vérifier conformité Play (données de santé, confidentialité, suppression de compte, Safe Place), conserver clé en lieu sûr. Les artefacts Actions du dépôt public ne sont pas un canal de test privé.

## Reprise Play Android — 11 décembre 2026

- [x] Diagnostiquer le crash JDK 17 dans le parseur Android Lint et passer le build Play à JDK 21.
- [x] Confirmer l’AAB signé, le manifeste fusionné et l’artefact 16518249673 du run 48777106187.
- [ ] Tester sur appareil (solo + couple) les parcours du dossier GOOGLE_PLAY.md, dont livraison FCM après fermeture ordinaire, refus des permissions, retour système et persistance.
- [ ] Préparer les URL publiques et le parcours de suppression de compte, finaliser Sécurité des données, santé et IARC selon la version distribuée.
- [ ] Après accord explicite et fin des tests internes, préparer test fermé et accès production. Poursuivre les portages manquants de ANDROID_PARITY.md avant de promettre la parité.

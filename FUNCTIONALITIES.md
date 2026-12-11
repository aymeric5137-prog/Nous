# Inventaire de portage mobile

La référence complète est le code du site dans `src/app.js`, `src/worker.js` et `PROJECT_STATE.md`. Ne pas supprimer les fonctionnalités web pendant le portage.

| Module | Flutter V0.2 | Reste à porter |
|---|---|---|
| Authentification | Connexion et déconnexion via API existante | Inscription, invitation, récupération, session sécurisée |
| Apparence | Sept palettes et aquarelles du web ; choix par compte/appareil | Décor auto, forme, texture, police, photo, animations |
| Accueil | Date, citation, planning, repas synchronisés au jour, ressentis, aperçu activité | Météo locale, horoscope, raccourcis cycle/relais, checklist et fil complet |
| Agenda | 4 vues, filtre personnes, couleurs, création/modification, droits serveur | École/nounou, cycle consenti, anniversaires complets, rappels et paramètres |
| À table | Menu Midi/Soir, illustrations web, catalogue et ajout d'ingrédients | Catalogue détaillé, préférences et allergènes, favoris, réserves et courses interactives |
| Maison | Consultation de routines | Pièces, attribution, occurrences et calendrier ménage, routines, budget |
| Conseil familial | Consultation | Création, réactions, réunions, projets et souvenirs |
| Messages | Lecture et envoi de texte | Photos, vocaux, vidéos, réactions, indicateurs, push |
| Moi | Navigation et consultation de quelques rubriques | Cycle, santé, sport, sommeil, journal, quiz, personnalisation complète |
| Safe Place | Non porté | Confidentialité, verrouillage, pacte, consentement, messages, carnet et jeux |
| Distribution | APK de test debug | Signature stable, mises à jour, iOS, stores |

Chaque fonctionnalité nécessite un test réel sur téléphone et une vérification des contrats API. Les rubriques non portées sont signalées, pas présentées comme fonctionnelles.


## État V0.3 (sources enregistrées, build en cours)
| Module | Portage ajouté | Limites |
|---|---|---|
| Courses | Ajout libre et raccourcis, mode illustré/écrit, coche/décoche, quantités, retrait | Catalogue complet et indispensables |
| Réserves | Ajouter, modifier, retirer, dates, priorité, panier | Historique, idées anti-gaspillage |
| Maison | Checklist avec échéances, report, passage, attribution tournante | Configuration et édition des pièces/routines |
| Relais | Demande, réponse, clôture, raccourci accueil | Push natif |
| Cycle | Début/fin, historique, symptômes personnels, consentement et lecture du partage | Réglages, calendrier et estimations complètes, affichage agenda |


## V0.4 — Authentification et identité
- Logo officiel issu des mêmes formes que le site, icône classique et adaptative Android.
- Inscription native et récupération par les API existantes ; vérification et réinitialisation via les liens web envoyés par email. Invitation, association du partenaire, onboarding complet et session persistante sécurisée restent à porter.


## V0.5
- Session persistante chiffrée avec validation serveur ; météo GPS à la demande ou commune, prévisions accueil/agenda. Push natif FCM préparé mais non activé ; les clés et déploiement serveur restent nécessaires.

- Flutter 0.6 : occasions natives via API, données partagées/privées selon serveur, pas de reprise automatique des budgets ou rubriques avancées. Accès directs sans hubs pour les fonctions portées.


## V0.7
Voir ANDROID_PARITY.md pour le tableau web/Android détaillé. Profil et association partenaire, anniversaires, Conseil (sujets/checklists/commentaires), sommeil, notes/journal texte privés et petits bonheurs sont intégrés aux sources ; build et tests réels en attente. Safe Place, boîte à outils, vide-tête, anti-gaspillage, portrait et plusieurs modules restent à porter.


## Distribution Android
- APK preview pour installation manuelle (package app.aftech.mind_days_preview).
- AAB release signé pour Play Console (app.aftech.minddays), workflow distinct et signature vérifiée à chaque build réussi ; aucune publication automatique. AAB signé et validé par le run 48777106187, version 0.7.0 / code 301, cible API 36.

## Android Play — 11 décembre 2026

- V0.7.0 conserve Flutter natif et ses écrans existants. La revue statique confirme inscription avec vérification e-mail, stockage sécurisé de session, météo approximative sur demande, retour par PopScope, icône Harmonie, utilisation des API du site et configuration client FCM.
- Le web V27 reste plus complet. Safe Place, Vide-tête, boîte à outils et routines enfant, anti-gaspillage et médias restent à porter. Se reporter à ANDROID_PARITY.md pour les parcours partiels et à GOOGLE_PLAY.md pour les validations avant distribution. Réception FCM, synchronisation en situation réelle et installation sur appareil restent à confirmer.

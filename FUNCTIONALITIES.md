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

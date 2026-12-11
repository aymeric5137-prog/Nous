# Audit de parité Android / site — 10 décembre 2026

Référence web : main 2a2ef0e43e35b04018a2ce9854a88b42ef6624ac, interface V27 (voir PROJECT_STATE.md). Référence Android : branche flutter-android-preview, V0.7.0+8, build 48543121293.
Méthode : inspection du routeur web `src/app.js`, des contrats `src/worker.js` et de la navigation et des implémentations Dart. Il s’agit d’un audit statique, pas d’un test de bout en bout sur appareil. Aucun compte réel modifié. Les fonctions partielles ne sont pas déclarées conformes.

| Domaine | Code Android V0.7 | Écarts connus / validations |
|---|---|---|
| Compte | Connexion, inscription, récupération, renvoi vérification, session chiffrée, profil, invitation, acceptation manuelle du lien | Onboarding complet, préférences de vie, association et lien profond, test envoi e-mail et changement de compte |
| Accueil | Date, citation, météo locale, planning, repas, ressenti, raccourcis relais/cycle et checklist | Horoscope, vide-tête, fil complet, raccourcis et visuels V27, paramètres d'accueil |
| Planning | Jour, 3 jours, semaine, mois, personnes, ajout/modification, permissions, événements récurrents anniversaire | Synchronisation nounou/école et vacances, horaires de travail complets, cycle partagé dans agenda, mise en page et filtres exacts |
| Anniversaires | Création prénom/nom/date/rappels, liste prochaine occurrence et retrait propriétaire | Test rappels et présentation, édition selon contrat web |
| Menus | Plan du jour, repas libre, catalogue partiel et illustrations | Catalogue complet et fiche recettes, catégories, favoris, préférences et allergies, portions/ingrédients à tester |
| Courses | Ajout, coche, quantité, suppression, affichage écrit/pictos | Dessins V27, rayons, swipe, indispensables et récurrences, historique, suppression groupée |
| Réserves | Ajouter, modifier, retirer, dates facultatives, ajout panier | Astuces conservation, produits ménagers, dernier utilisé, anti-gaspillage et restes (fridgeideas absent) |
| Occasions | Création, courses et cadeaux sur la branche Android | Test des droits cadeau secret, édition et listes, synchronisation |
| Maison | Checklist et occurrences, lecture pièces/routines | Configuration et édition pièces/membres, attribution, répartition, calendrier ménage, routines et missions, budget, produits et astuces |
| Conseil de famille | Catégories, sujets, commentaires, checklist, archive/réouverture ajoutés | Propositions, accords, aventure, réunions, conversion en planning, intégration vide-tête et projets |
| Messages | Lecture/envoi texte | Photos, vocaux, vidéos, réactions, accusés, vide-tête interactif, historique et rendu complet |
| Safe Place / Nous | Écran d'attente explicite | Ensemble du module, confidentialité, pacte, PIN, partage consenti, messagerie séparée, attentions, jeux et carnet |
| Moi | Navigation, thèmes locaux, sommeil, journal et notes privés texte, petits bonheurs | Présentation homme/femme, créature, portrait/quiz, sport, énergie détaillée, médicaments, détente, préférences et inspirations, journal dessiné et partagé, tri des notes |
| Cycle | Périodes, symptômes, partage consenti | Configuration, calendrier, estimation indicative, symptômes et historique détaillés |
| Boîte à outils | Pas portée | Missions animées, minuteurs, routines personnalisées, transition enfant, outils parents |
| Budget et album | Pas portés | Budget familial, photos |
| Notifications | FCM configuré dans build 0.6.1 ; serveur fusionné dans main, 42 tests et migration SQLite réussis | Déploiement Cloudflare et D1 réels, réception téléphone fermé, test permission, catégories, taps, révocation, confidentialité |
| Météo | GPS approximatif à la demande et commune, accueil et agenda | Test permission refusée, hors ligne et lieu sauvegardé |
| Ergonomie | Flutter natif, navigation 5 onglets, thèmes et illustrations partielles | Parité visuelle V27 et densité, retour imbriqué, accessibilité, mise à jour APK et signature stable |

Contrôle mécanique : 27 routes explicites dans screen(), dont Safe Place en attente, inspirations en consultation et santé partiel. Destinations sans écran associé : fridgeideas, tools, portrait. Certains hubs sont présents dans le code sans raccourci direct. Ajouter des routes réellement implémentées et vérifier leur accessibilité, ne pas maquiller les modules en utilisant une WebView.

Critères de sortie : chaque fonction web a un parcours Android accessible et testable ; mêmes règles API et confidentialité ; scénarios sur compte de test solo et couple ; tests UI, erreurs réseau, cycle de vie, synchronisation, droits et notifications. La compilation seule ne valide pas ces critères.

## Vérifications complémentaires — 11 décembre 2026

- Le paquet Play est distinct de l’APK de prévisualisation. La session réutilise le jeton du stockage sécurisé puis vérifie `/api/me`. Les écrans empruntent les mêmes ressources serveur que le site. Le bouton retour est géré via `PopScope` dans les parcours d’authentification et de navigation. Ces éléments ont été vérifiés dans le code.
- Météo — demande facultative de localisation au premier plan, coordonnées arrondies à deux décimales, possibilité de recherche manuelle. Le Worker transmet les coordonnées à Open-Meteo pour les prévisions.
- Push — le client doit obtenir une configuration serveur, autoriser FCM et enregistrer le jeton de l’appareil avec la session. Le serveur envoie des notifications visibles par FCM HTTP v1. Aucune mesure de réception en arrière-plan ou processus fermé dans cet audit.
- Safe Place est un écran d’attente. Le code V0.7 ne fournit pas la prise en charge du Vide-tête via la messagerie, ni les missions et routines enfants. Les notes sur le web et les dernières illustrations V27 restent des références de portage.

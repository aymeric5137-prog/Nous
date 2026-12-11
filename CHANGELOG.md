# Historique
- V17 : compléments outils parents, sélection anti-gaspi, mode restes et synchronisation des manquants. Commits 18315cb, fbfd39f ; tests caac70a. Contrôles isolés réussis, production à vérifier.
- V16 : missions animées et routines planifiées avec rappels, réserves intelligentes, anti-gaspi autonome (main a53304d).
- Historique antérieur : PROJECT_STATE.md.

- V18 : sept missions illustrées évolutives ; brossage en quatre zones et douze consignes, repère parent repliable, validation manuelle des gestes, progression finale. Contrôles isolés réussis, production non vérifiée.

- V19 (branche `maison-outils-v19`) : liste quotidienne unique avec filtres personnes/pièces, formulaire direct, questionnaire initial de répartition et priorités, mode minimum, placard ménager partagé et dix conseils de nettoyage. Syntaxe Worker et script HTML contrôlée ; trois assertions fonctionnelles isolées du stock et cinq contrôles de présence des garde-fous réussis. Pas de publication.

- Correctif V19 : boîte à outils déplacée en première carte du Quotidien, doublon Maison et raccourci Conseil retirés ; missions et routines conservées. Syntaxe contrôlée et une seule entrée de menu vérifiée.

- V19.2 : accès unique Ma boîte à outils dans Notre maison, première carte ; entrée Quotidien retirée. Syntaxe et unicité vérifiées.

- V20 : Outils remplace Messages dans la barre basse ; Messages accessible en haut avec badge, suppression de la carte redondante Maison. Syntaxe, unicité et routage des sous-pages outils vérifiés.

- V21 (branche d'essai) : cerveau Accueil, note privée locale ou partagée, classement local par règles prudentes, courses automatiques, message interactif, vérification des courses, acceptations partielles et tâches attribuées au partenaire. Réponses via messagerie/push existant. Tests isolés de classement et syntaxe réussis.

- V22 (9 décembre 2026) : dictée facultative du vide-tête, recherche de recettes dès la première lettre et cartes illustrées défilantes, corbeille directe dans chaque ligne du panier, astuces filtrables et repères de sélection contrastés. Syntaxe isolée du gabarit, du script navigateur et du Worker et 11 assertions de classement/présence réussies lors de la reprise. Build complet et production non vérifiés.

- V23 (9 décembre 2026) : Vide-tête avec classement proposé et corrigible Maison / Rendez-vous / Conseil, validation partenaire, rendez-vous en attente puis date/personnes choisies, sujet créé au conseil, historique paginé interactif, notes privées locales. Cerveau déplacé dans l’en-tête. Cocon : dessin conservé, accès direct par pièce, choix multiple indépendant, commun ou rotation, écran Qui fait quoi libre et questionnaire avancé facultatif. Réserves : espace alimentaire et ménager réunis, 18 fiches ménage détaillées. Syntaxe et 12 contrôles isolés réussis ; npm, D1 et mobile non vérifiés.

- V24 (9 décembre 2026) : huit accès directs dans Quotidien, raccourcis secondaires, réserves ouvertes directement avec onglet ménage, sujets en cours du conseil accessibles sans catégorie, accès directs Moi (sommeil, médicaments, énergie, carnet, notes, quiz, inspirations, détente, préférences) et outils parents, paramètres groupés sans sous-menu obligatoire, retour direct à l’onglet principal. Anciennes routes conservées, données inchangées. Syntaxe et 12 contrôles isolés réussis.

- V24 (reprise) : rétablit l’accès facultatif à l’activation du suivi du cycle depuis Moi, y compris pour un profil masculin sans suivi actif. Trois tests de régression ajoutés ; exécution isolée réussie, suite npm non exécutée.

- V25 : réintégration ciblée de Nos occasions depuis la branche divergente V19, sans écrasement V24. Courses exceptionnelles, cadeaux par personne avec cinq états, budgets, menus, invités, préparatifs, archivage/copie, liens agenda et accès directs. Ajout rapide et suppression directe des articles, paramètres avancés repliés. Syntaxe isolée et assertions de validation/confidentialité réussies, cas URL positive non exécuté dans l’isolat.

- V26 (branche `transition-enfant-v26`) : outil de transition enfant, papillon/fusée/fleur/renard, durée 1–15 min et étape suivante facultative, progression visuelle, pause/reprise et repère parent. Syntaxe du gabarit et du script navigateur contrôlée ; sept assertions isolées de progression réussies. Tests Node ajoutés ; suite complète et mobile non vérifiés. Non fusionnée/non publiée.

- Accord explicite de publication V26 reçu le 9 décembre 2026 ; identifiant de version `2026-12-09-transition-enfant-v26`. Vérification de la production et tests complets restant à effectuer.

- Correctif V26 : mise à jour de deux tests de régression devenus incompatibles avec les accès directs V23/V24 (pièces et outils parents). Cinq tests concernés rejoués dans un isolat JS, réussis. Aucun changement de fonctionnalité ni de données.

- V27 (branche illustrations-v27) : réutilisation des dessins SVG historiques, compléments assortis pour les accès directs, cartes enfants illustrées par les scènes existantes, cartes parents et Moi illustrées. Aucun changement de route ou de stockage. Contrôles isolés : syntaxe, couverture des 31 raccourcis, dessin maison et navigation inchangés. Non publiée ; validation visuelle mobile et suite complète à faire.

- Accord explicite de publication V27 reçu le 9 décembre 2026 ; version cible `2026-12-09-illustrations-v27`. Build Cloudflare et validation visuelle à confirmer.

- 11 décembre 2026 — branche `feature/admin-signup-email` : alerte administrative sur création de compte, avec identifiant, adresse et date ; aucune modification des comptes existants ni publication.

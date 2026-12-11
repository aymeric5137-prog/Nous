# Historique mobile Flutter

## V0.2 — 8 décembre 2026 (branche de test)
- Interface réécrite à partir du site : palettes, aquarelles et recettes illustrées originales, cartes éditoriales et cinq entrées.
- Navigation jour/3 jours/semaine/mois, filtres et couleurs du foyer, formulaire natif de rendez-vous, lecture des permissions existantes.
- Menus liés au jour, catalogue partagé, repas et ingrédients envoyés à l'API existante, ressentis et messages texte modifiables.
- Préférences de thèmes et indicateur local, par compte.
- Compilation debug via GitHub Actions ; résultat du nouveau build à vérifier. Pas de publication ni de fusion dans main.
- Parité complète non atteinte ; voir TODO et FUNCTIONALITIES.

## V0.1 — 8 décembre 2026
- Prototype natif Flutter en lecture seule. Compilation réussie et fonctionnement confirmé par l'utilisateur. Design prototype rejeté.


## V0.3 — 8 décembre 2026
- Portage des courses, des réserves, des actions de relais, des raccourcis de suivi privé et de la checklist Maison. Récurrences calendaires et attribution tournante selon le code web.
- Confidentialité : symptômes privés, partage des périodes via consentement serveur, effacement des données partagées en cas d'échec de rafraîchissement.
- Correction de la libération des contrôleurs de dialogues ; build Android 0.3.0+3, annulation des builds supplantés. Compilation non encore confirmée.


## V0.4 — 9 décembre 2026
- Icône officielle Harmonie, ressources Android toutes densités et icône adaptative, logo de bienvenue.
- Création de compte, récupération du mot de passe et renvoi du lien de vérification par les API existantes. Build Android 0.4.0+4 lancé, validation restant à confirmer.


## V0.5 — 9 décembre 2026
- Session chiffrée persistante et restauration au lancement ; GPS facultatif et météo par commune, accueil et agenda.
- Préparation FCM native avec activation conditionnelle, réglages et API serveur sur branche isolée. Aucun push réel validé, configuration Firebase et déploiement requis.

- Flutter 0.6 : navigation Quotidien directe et premier port natif des occasions (création, ajout/modification, cases, états cadeaux, cadeau privé, archivage). Workflow Android incrémenté ; compilation à confirmer.


## V0.7 — 10 décembre 2026
- Portage des écrans compte, anniversaires, conseil, sommeil, journal et notes privés et petits bonheurs. Correction du 29 février en agenda. Audit des fonctionnalités web dans ANDROID_PARITY.md. Build Android avec Firebase obligatoire. Tests téléphone à faire.


## Chaîne Play Store — 10 décembre 2026
- Ajout d'une compilation AAB release signée séparée de l'APK preview ; Firebase dédié, API cible 36+, contrôle du certificat, artefact AAB seul. VersionCode automatique. Aucun déploiement Play Store.

## Chaîne Play Android — 11 décembre 2026

- JDK 21 explicitement configuré pour Flutter/Gradle. Le run 48551024440 échouait dans Android Lint (`firebase_core:lintVitalAnalyzeRelease`) parce que le parseur Kotlin/Java appelait `java.util.List.removeLast()`, absent de JDK 17. Lint reste actif.
- Versions des dépendances Dart directes du build Play alignées sur les versions résolues dans le run précédent. Contrôles supplémentaires sur le bundle signé via bundletool, métadonnées et permissions fusionnées, SDK cible précisément 36.
- Ajout du dossier GOOGLE_PLAY.md et actualisation de la revue de parité statique. Aucun envoi en Play Console.

- Builds Play 48776958192 et 48777106187 réussis. L’artefact final 16518249673 contient `MindAndDays-0.7.0-301.aab`. Signature de la clé d’importation existante, bundletool, package, SDK cible et code de version vérifiés.

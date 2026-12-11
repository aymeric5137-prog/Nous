# Consignes de développement

- Mind & Days : application web Cloudflare + portage mobile Flutter natif. Aucun Capacitor ni WebView.
- Ne pas fusionner, déployer ni publier sans accord explicite. Travailler sur une branche dédiée, préserver les données, l'authentification et les permissions serveur.
- Le code web `src/app.js` et `src/worker.js` est la référence des fonctionnalités et de leur design. Inspecter le dernier main avant tout portage. Ne pas remplacer un écran interactif par une fausse maquette.
- Lire `PROJECT_STATE.md`, `FUNCTIONALITIES.md`, `TODO.md`, `CHANGELOG.md` au début de chaque session ; noter les changements effectivement réalisés et les validations restantes.
- Les tests mobiles utilisent de vraies données via l'API ; privilégier un compte de test et ne pas modifier la production pendant les tests automatisés.
- Ne jamais committer de mots de passe, jetons ou clés privées. Prévoir une signature de bêta stable pour les MAJ Android.

- Flutter 0.6 : accès directs Quotidien et occasions via l’API V25, sans WebView. Respecter les cadeaux privés, pas de copie dans le panier quotidien. Ne pas publier stores sans accord.

- Distribution Android : utiliser le workflow signé sur `flutter-android-preview` avec JDK 21 et Android Lint actif. Vérifier le manifeste AAB, le certificat d’importation et le code de version dans le dernier run avant de désigner un fichier à importer. Consulter GOOGLE_PLAY.md pour les déclarations, et ne jamais envoyer une release sur Play sans l’accord explicite de l’utilisateur.

# Mind & Days — aperçu Flutter
Branche isolée `flutter-android-preview`. Ne pas fusionner dans main ni publier Cloudflare ou les stores sans accord explicite.

## Contenu
- Android Flutter, interface Dart/Material 3, aucun WebView ni Capacitor.
- Connexion HTTPS à l'API existante, session uniquement en mémoire, consultation du profil, agenda, repas, tâches et messages texte. Aucun ajout/modification/suppression d'entrée utilisateur.
- Safe Place, notifications, écritures, thèmes personnalisés, stockage sécurisé, iOS et synchronisation hors ligne non implémentés.
- Les libellés de certaines entrées et la compatibilité avec la production restent à tester sur un vrai compte et un téléphone.
- L'APK de test est signé en debug ; pas de garantie de mise à jour en place entre builds tant qu'une clé de signature permanente dédiée n'a pas été configurée. Ne jamais déposer une clé de signature ou un mot de passe dans le dépôt.

## Compilation
Le workflow `.github/workflows/flutter-preview.yml` génère un projet Android Flutter, copie les sources, ajoute la permission Internet, exécute l'analyse et construit un APK debug. Il publie uniquement un artefact Actions, pas un déploiement.
L'APK doit être disponible dans les artefacts du run réussi sous le nom MindAndDays-Flutter-preview.

Sans Actions, sur un poste avec SDK Flutter stable et SDK Android :
```sh
flutter create --platforms=android --org app.aftech --project-name mind_days_preview /tmp/mind_days_preview
cp mobile/flutter/lib/*.dart /tmp/mind_days_preview/lib/
cd /tmp/mind_days_preview
rm -f test/widget_test.dart
flutter pub get
flutter analyze
flutter build apk --debug
```
Le manifeste debug Flutter inclut la permission Internet. Le fichier est dans build/app/outputs/flutter-apk/app-debug.apk.

## État
Sources et workflow préparés ; aucune compilation réussie ni aucun APK attesté à ce stade. Vérifier Actions, corriger les éventuelles erreurs de build, tester l'installation et les comptes, puis définir une signature stable pour la bêta.

## Mise à jour 0.6
Le run Android 0.5 48262203257 a réussi. Le code a depuis ajouté le stockage sécurisé de session, météo/GPS opt-in, configuration FCM facultative, plusieurs écritures et désormais les occasions natives via l’API V25. Les anciennes indications de lecture seule ci-dessus sont historiques. Le nouvel APK 0.6 est à confirmer via Actions ; le serveur V25 doit être déployé. Le suivi FCM réel, iOS et la parité complète restent à tester.

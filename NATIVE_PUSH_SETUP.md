# Notifications natives Android — configuration

Branche de préparation serveur, non déployée. Le client Flutter 0.5 est dans `flutter-android-preview`.

1. Créer ou sélectionner un projet Firebase AF-Tech, activer Cloud Messaging HTTP v1 et enregistrer l'application Android `app.aftech.mind_days_preview` (identifiant existant de l'APK de test). Pour iOS, préparer plus tard l'application iOS et APNs.
2. Mettre le contenu du fichier de configuration Android `google-services.json` dans le secret GitHub Actions `FIREBASE_ANDROID_CONFIG` (uniquement la configuration client, jamais une clé de compte de service). Le workflow compile sans push si absent. Configurer les restrictions appropriées des clés API côté Firebase.
3. Créer un compte de service dédié avec les permissions minimales d'envoi FCM. Enregistrer son JSON uniquement dans le secret Cloudflare Worker `FCM_SERVICE_ACCOUNT` ; ne jamais le committer, le communiquer dans le chat ni l'inclure dans l'APK.
4. Rebaser ou fusionner cette branche sur le dernier main après revue, exécuter `npm run check`, contrôler la migration D1 `0099_native_push.sql`. Appliquer la migration et déployer seulement après autorisation explicite. Le Web Push existant reste indépendant.
5. Recompiler le client Flutter avec le secret de configuration, installer l'APK, activer les notifications dans Paramètres et accepter la permission Android. Tester sur deux comptes dédiés : réception au premier plan et en arrière-plan, appui notification, révocation après déconnexion, rotation du jeton, expiration, catégories et rappels.

Les notifications sont génériques, sans contenu des messages ni données intimes. Les abonnements sont liés à une session serveur valide, avec nettoyage des abonnements expirés. Pas de service de surveillance GPS en arrière-plan. Une application forcée à s'arrêter peut ne pas recevoir de push jusqu'à sa prochaine ouverture.

État : code proposé, aucun secret configuré ni livraison FCM vérifiée. Le serveur de production n'a pas été modifié. Tester la configuration sur un environnement dédié avant publication.

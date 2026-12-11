# État du projet — Mind & Days

## 8 décembre 2026 — calendrier et cycle
- Branche de travail : amelioration-calendrier, sans publication.
- Appui long ou simple sur un rendez-vous saisi : menu de gestion. Modification et déplacement en place, suppression confirmée. Permissions d'origine conservées ; éléments synchronisés non modifiables.
- Cycle : sections repliables avec compteurs, flux masqué hors règles, bouton d'enregistrement de la journée. Les données et le consentement au partage sont conservés.
- À tester : Android/iOS, vues jour/3 jours/semaine/mois, droits du partenaire, enregistrement et réouverture des symptômes, thème nuit.
- Attendre le retour utilisateur avant de refondre l'organisation du calendrier. Ne pas publier sans accord explicite.

## Accueil — 8 décembre 2026
- Bandeau date, météo locale (ville du planning), citation et horoscopes ludiques Poissons/Cancer/Verseau, navigation manuelle et rotation toutes les quatre heures. Textes originaux locaux, sans flux externe ; désactivables dans Mon accueil.
- Raccourcis compacts cycle et relais ; demandes actives signalées sans carte volumineuse. Planning puis repas (liaison du jour conservée). Ressentis, maison et fil d’activité repliés ; fil limité initialement à trois événements, sans rappel repas en doublon.
- À tester sur mobile et dans tous les thèmes, y compris les raccourcis et les notifications de relais. Aucune publication.

## Raccourcis santé et accueil
- Fleur début/fin des règles, compteur J1/J2… et périodes persistées côté serveur. Jour d’arrêt inclus dans l’historique ; aucune estimation d’intensité pour une migraine.
- Raccourcis de symptômes facultatifs et personnalisables dans Mon accueil (8 maximum, dont migraine), journal quotidien privé avec marque migraine sur le calendrier. Les symptômes ne sont pas transmis au partenaire. La période reste soumise au consentement existant.
- Relais : pictogramme mains seul, information ⓘ et statut actif. Ressentis visibles après les repas ; tâches sous forme de compteur repliable ; fil d’activité limité à une activité initialement.
- À tester : dates début/fin, passage de minuit, historique antérieur, annulation et droits, saisie simultanée, petit écran et thème nuit. Pas de publication.

## Vérifications avant publication
- Syntaxe du Worker et des scripts navigateur contrôlée ; cinq vérifications du compteur des règles réussies dans un environnement JS isolé. Tests Node ajoutés pour le build Cloudflare.
- Planning rafraîchi immédiatement après le bouton fleur ; historique affiché sans imposer de configuration des estimations. Version cible : 2026-12-08-accueil-cycle-v9.
- Accord utilisateur pour publier le 8 décembre 2026. Vérifier la version servie après intégration dans main et tester sur téléphone.

## Checklist accueil — 8 décembre 2026
- Les petites tâches sont directement visibles et cochables sur l’accueil. Cases à cocher, compteur fait/à faire, tâches terminées aujourd’hui conservées avec possibilité de décocher. Les tâches communes et personnelles utilisent la même occurrence enregistrée côté serveur que le module Maison. Les cinq premières sont affichées, bouton pour toutes les afficher.
- Syntaxe navigateur et test isolé de sélection des tâches vérifiés. À tester sur mobile et avec deux comptes. Préparé sur la branche de travail, sans publication.

## Menus — recherche de plats
- Remplacement de la liste déroulante de recettes par une sélection illustrée : entrées, plats froids, plats chauds, sous-thèmes et recherche par nom ou ingrédient. Midi/soir excluent les desserts et goûters sucrés, dessert conserve son propre choix. Recette libre, portions et synchronisation des ingrédients conservées. Accès panier réduit à 🧺 avec libellé accessible.
- Syntaxe et classement des 300 recettes vérifiés ; à tester sur téléphone. Préparé sur la branche de travail sans publication.

## Fluidité et navigation
- Correction du bouton ‹ des calendriers qui était intercepté comme un retour de page. Conservation de la position de défilement après rendu et retour ; dates sélectionnées de l’accueil et du planning, jours dépliés, mode repas, filtres de recherche et sous-vue Maison restaurés lors du retour.
- Rendu météo et école du calendrier conserve la position et les jours ouverts. Syntaxe vérifiée ; tests réels sur téléphone nécessaires. Présentation du planning à revoir avec l’utilisateur. Branche de travail uniquement, pas de publication.

## Raccourcis santé — sélection visible
- Aperçu des icônes activées, compteur, coche explicite, confirmation d'ajout ou de retrait, bouton Voir mon accueil. Un symptôme noté aujourd'hui affiche aussi une coche sur l'accueil. Syntaxe vérifiée ; test mobile restant. Pas de publication.

## Publication V10 — 8 décembre 2026
- Accord explicite de l'utilisateur pour intégrer toutes les modifications sur main et déclencher la publication Cloudflare.
- Version cible : 2026-12-08-fluidite-menus-v10. Checklist accueil, sélection des menus, panier compact, navigation et raccourcis santé regroupés. Syntaxe des scripts validée ; tests mobiles et confirmation du déploiement à effectuer.

## Suivi des symptômes et migraines
- Plus sur la journée du cycle, enregistrement immédiat privé des symptômes, y compris les jours passés. Compteur de règles, calendrier et détails existants conservés. Comparaison mensuelle des jours avec migraine, répartition descriptive sur règles observées (5 jours avant, pendant, entre deux débuts, phase indéterminée). Pas de diagnostic ni assimilation des jours non renseignés à des jours sans migraine. Syntaxe et calcul exemple vérifiés ; test mobile et D1 requis.

## Agenda familial et météo
- Vue par jour, 3 jours, semaine, mois ; sélection du jour et + local ; filtres et couleurs du foyer Maison, plusieurs personnes, heure début/fin, pictos prédéfinis et favoris. Les anciens rendez-vous restent visibles. École et nounou restent synchronisées en lecture seule. Modification/suppression selon droits existants. Météo retirée du planning, conseil ⚠️ sur accueil uniquement si pertinent.
- Syntaxe et validation de champs contrôlées ; tester sur téléphone, notamment couleurs, synchronisation et partage. Aucun changement de schéma de base.

## Version V11 — 8 décembre 2026
- Agenda familial, alertes météo accueil et suivi rapide des migraines regroupés. Attribution des périodes partagées au partenaire corrigée. Version 2026-12-08-agenda-sante-v11. Syntaxe validée ; vérification sur téléphone, tests D1 et confirmation Cloudflare restant à effectuer.


## Horoscope personnalisé — 8 décembre 2026
- Branche `horoscope-personnalise`, sans fusion ni publication. Les douze signes sont proposés au premier accès (y compris les comptes existants non configurés) après le choix du profil. Sélection multiple ou refus explicite, mémorisés dans une entrée privée `horoscopepref` par compte. Aucun signe imposé.
- Paramètres > À mon image > Mon accueil : modification ou désactivation du choix. Le bandeau existant ne présente que les signes choisis ; un seul signe sans flèches, aucun signe sans carrousel. Textes ludiques locaux (8 par signe), indépendants de la position du signe ; rotation existante conservée.
- Pas de migration D1 nécessaire (table d’entrées existante). Vérifier sur mobile la première ouverture, les comptes existants, les thèmes, les deux partenaires, la reconnexion, le changement de téléphone et les écritures D1. Aucune publication sans accord explicite.


## Planning : modification directe et filtre par prénom — 8 décembre 2026
- Branche `planning-couleurs-modification`, basée sur `horoscope-personnalise` pour conserver les deux changements. Appui simple sur un rendez-vous personnel : ouvre directement le formulaire prérempli sur l’accueil et dans les quatre vues agenda. Appui long : menu de gestion. Enregistrement depuis l’accueil : retour à la journée modifiée ; suppression confirmée. Droits existants conservés, rendez-vous du partenaire en consultation et synchronisations externes en lecture seule.
- Filtre déroulant Tous puis prénoms du foyer dans l’agenda et sur l’accueil. Couleurs reprises de Maison, fond teinté et bande multicolore si plusieurs personnes. Les personnes restent sélectionnables dans le formulaire.
- Analyse syntaxique des scripts navigateur réussie ; contrôles isolés couleurs, routage modification et droits, identifiant conservé sur accueil. Tester sur mobile, thèmes, D1 et synchronisation réelle. Pas de publication sans accord.


## Cycle dans le planning — 8 décembre 2026
- Cycle rose réservé au suivi menstruel dans l’accueil et l’agenda (pastilles roses dans les dates, fond teinté, bordure pointillée pour les estimations). Libellé Jour N si connu. Appui sur son propre cycle ouvre le suivi au jour sélectionné ; cycle partagé du partenaire en lecture seule.
- Filtrage Tous / prénom sur l’identité réelle du propriétaire. Seules les règles autorisées par le partage existant sont visibles au partenaire ; aucune donnée de migraine ni de symptômes dans les lignes du planning. Estimations personnelles uniquement. Réglages d’affichage existants conservés.
- Syntaxe des scripts validée ; contrôles isolés du consentement, de l’attribution, du rose, des estimations et du masquage réussis. Vérification réelle mobile et D1 à faire. Branche `planning-couleurs-modification`, pas encore publiée.


## Publication V12 — 8 décembre 2026
- Accord explicite utilisateur pour intégrer sur main et publier. Version cible : `2026-12-08-planning-cycle-horoscope-v12` ; contient l'ensemble des corrections planning, cycle et horoscope personnalisé de cette branche. Déploiement Cloudflare et validation sur téléphone à confirmer.


## Fluidité des cases agenda et repas — 8 décembre 2026
- Appui long (~450 ms) sur une case date : ouvre le rendez-vous modifiable s’il est seul, propose les rendez-vous s’ils sont plusieurs, ou ouvre l’ajout si la journée est vide. Appui simple ou long sur un rendez-vous personnel ouvre le formulaire prérempli. Défilement sans déclenchement intentionnel ; droits du partenaire et sources externes préservés.
- Les cases Midi/Soir sur l’accueil et repas dans l’agenda ouvrent directement le sélecteur de recettes partagé avec le module Menus. Modification, suppression, portions, filtres alimentaires et synchronisation des ingrédients avec le panier conservés ; rafraîchissement après sauvegarde.
- Contrôles de syntaxe navigateur et tests isolés appui court, long, glissement et suppression du double déclenchement réussis. Test tactile réel et sauvegarde D1 restent à faire.
- Accord utilisateur pour intégrer les corrections sur main. Version cible : 2026-12-08-cases-interactives-v13. Déploiement Cloudflare à confirmer.


## Portage Flutter — 8 décembre 2026
- Branche isolée `flutter-android-preview` (aucune fusion dans main, aucune publication Cloudflare ou store). L'APK V0.1 a été compilé et l'utilisateur a confirmé son installation et fonctionnement ; son interface standard est rejetée.
- V0.2 : design réécrit depuis le code web (sept palettes, aquarelles et recettes illustrées réutilisées, navigation 5 entrées, cartes et thème Minuit). Préférences locales par compte. Accueil, planning avec sélection jour/3 jours/semaine/mois, filtres et couleurs du foyer, modification des événements personnels et délégués selon autorisation serveur, formulaires repas et catalogue partagé, écriture de ressenti et de messages texte.
- Utilise exclusivement l'API HTTPS existante, aucun WebView/Capacitor. Session en mémoire ; pas de stockage de mot de passe. Compte et données existants ; les formulaires V0.2 écrivent réellement en production via l'API, donc tester les écritures avec précaution.
- Modules encore incomplets : recettes (filtres allergènes/régimes, favoris et détails), courses/maison/conseil/anniversaires (consultation), cycle, santé, Safe Place, notifications, médias, synchronisations école/nounou, configuration complète, hors ligne, iOS. Ne pas présenter la V0.2 comme une parité complète du site. L'interface est une transposition native, pas un rendu pixel-identique.
- Workflow Android `.github/workflows/flutter-preview.yml`, SDK Flutter 3.50.2, analyse statique avant build. V0.2 APK debug ; clé stable à mettre en place avant diffusion et mises à jour régulières. Une désinstallation de l'ancien aperçu peut être requise en cas de signature différente ; données serveur conservées, préférences locales non.
- Build corrigé du widget Door lancé (run 48150570499) ; résultat et validation sur téléphone à confirmer.


## Flutter V0.3 — 8 décembre 2026
- V0.2 compilée avec succès (run 48150570499, artefact 16209173425). Installation V0.2 et tests sur compte réel non encore confirmés.
- V0.3 : courses illustrées/écrites (ajout, coche, quantité, retrait), réserves (ajout/modification/retrait, date facultative, DLC/DDM, priorité, ajout aux courses), demande de relais et réponse/clôture, suivi des périodes et symptômes privés via cycle-quick et partage consenti, checklist Maison et récurrences reprises du code web (done/undo/skip/postpone, rotation, échéances calendaires). Aucun changement de base ni d'API.
- Les écritures passent par les API existantes et affectent les données réelles : utiliser un compte de test pour validation. Le calendrier du cycle, les prédictions et sa configuration, les recettes avec filtres alimentaires, les synchronisations scolaires, la configuration Maison, les modules personnels et Safe Place, notifications et médias restent incomplets. Ne pas annoncer une parité complète. Le mode illustré courses repose sur des pictos et non le catalogue complet du site.
- Workflow V0.3 lancé (run 48162882104), analyses statiques et APK debug à confirmer. Les builds supplantés sont annulés automatiquement. La signature stable n'est pas encore configurée. Aucun déploiement web ni store.


## Flutter V0.4 — 9 décembre 2026
- V0.3 compilée avec succès (run 48162882104, artefact 16219656060). Retour utilisateur : icône incorrecte et absence de création de compte au démarrage.
- V0.4 : logo Harmonie repris à l'identique depuis les formes SVG du Worker web, icône Android classique et adaptative, logo sur l'écran de connexion et libellé Mind & Days. Inscription native via /api/register (prénom, email, mot de passe 12 caractères minimum, vérification par email), récupération /api/forgot et renvoi /api/resend. Les liens de vérification/réinitialisation restent traités par le site ; aucun contournement de vérification ni stockage du mot de passe.
- Build V0.4 lancé (run 48255312165), à confirmer. Tester l'icône et le parcours d'inscription sur un compte dédié. Pas de modification du serveur ni publication sur les stores. Signature de bêta permanente toujours à configurer.


## Flutter V0.5 — 9 décembre 2026
- V0.4 compilée (run 48255312165, artefact 16260538942). Retour utilisateur : notifications absentes, demande GPS météo, reconnexion à chaque fermeture.
- V0.5 : jeton de session seul conservé dans flutter_secure_storage, validation /api/me au démarrage, suppression à déconnexion/401, erreur réseau distinguée de l’expiration, pas de mot de passe enregistré. Durée de session du serveur : 30 jours. Sauvegardes Android désactivées. GPS approximatif à la demande (permission uniquement au premier plan), commune manuelle, prévisions via API météo existante, cache 30 min, affichage accueil et agenda ; coordonnées arrondies, conservées localement, pas de partage partenaire.
- Client Firebase Messaging et réglages par catégorie, permission Android, test, rotation des jetons, navigation et déconnexion préparés. Serveur FCM HTTP v1 + migration D1 sur branche distincte `native-push-server-preview`. Blocage : configuration client `FIREBASE_ANDROID_CONFIG`, secret Worker `FCM_SERVICE_ACCOUNT`, revue/tests et autorisation avant migration/déploiement. Sans configuration, push explicitement indisponible. Aucun déploiement ni création de projet Firebase effectués.
- Build 0.5.0+5 run 48262203257 lancé ; compilation et tests sur appareil non confirmés. Signature stable à préparer.

## Flutter 0.6 — 9 décembre 2026
- Dernier APK 0.5 confirmé par Actions run 48262203257 ; nouveau port natif des occasions et navigation directe, build 0.6 à confirmer. Nécessite le serveur V25 déployé. FCM réel reste conditionné à la configuration et à l’intégration serveur. Pas de parité complète du site, pas d’iOS compilé.


## Flutter V0.6.1 — 10 décembre 2026
- Configuration Firebase client et secret Worker confirmés par utilisateur, sans lecture des secrets. Build Android obligatoire FCM (projet mindanddays, package inchangé), run 48541756974. Ancien build V0.5 réussi mais antérieur à la configuration. Serveur sur `native-push-ready` basé sur main récent ; migration, déploiement et test réel restent nécessaires. Pas de publication sans accord.


## Flutter V0.7 — 10 décembre 2026
- Accord de déploiement FCM reçu ; PR serveur #16 fusionnée sur main (2a2ef0e43e35b04018a2ce9854a88b42ef6624ac). 42 tests serveur et migration SQLite réussis ; déploiement Cloudflare/D1 distant non confirmé. V0.6.1 Firebase obligatoire compilée, run 48541756974, artefact 16405225469.
- Audit statique web V27 / Android consigné dans ANDROID_PARITY.md. V0.7 : profil, invitations, acceptation manuelle de lien, permissions planning, anniversaires avec rappels, conseil de famille (sujets/checklist/commentaires/archive), sommeil, notes et journal privés texte, petits bonheurs. Compilation run 48543121293 à confirmer. Aucune parité complète ni test téléphone affirmé.


## Distribution Google Play — 10 décembre 2026
- V0.7 preview compilée avec succès : run 48543121293, artefact 16405411628. Parité web/Android encore incomplète (ANDROID_PARITY.md).
- Utilisateur confirme les quatre secrets de signature et le secret Firebase release. Workflow distinct `.github/workflows/flutter-play-bundle.yml` ajouté, commit c442f967036d6b4ee8aba19b574d9294c6ff6c3b, run 48551024440. Package définitif app.aftech.minddays, cible API 36 minimum, min SDK 24 minimum. JKS d'importation alias minddays ; génération release, vérification JAR et comparaison certificat upload. VersionCode = run_number*100+run_attempt. Secrets non lus ni affichés. Pas d'envoi Google Play ; test interne soumis à validation et import manuel. Vérifier résultat du run et signature avant annoncer l'AAB.
- Capture Cloudflare utilisateur confirme Ready pour d17eb6e8 (FCM serveur), réception mobile réelle reste à vérifier.

## Distribution Play Android — 11 décembre 2026

- Références de reprise : web `main` 2a2ef0e43e35b04018a2ce9854a88b42ef6624ac, branche Android initiale 3e87ea0727e5c1187e507e8e0271656532cf9cd7. À la reprise, 72 commits propres Android et 162 propres web. Pour l’audit des fonctionnalités du site, lire les sources au commit web. Aucune fusion web ou publication.
- Le run 48551024440 a échoué dans `:firebase_core:lintVitalAnalyzeRelease` à cause d’un `NoSuchMethodError` sur `java.util.List.removeLast()` dans `JavaDocParser.parseDataItem`, sous Temurin 17. L’APK debug historique 48543121293 est vert et ne couvre pas ce contrôle de release. Correctif JDK 21 : d4ea5f1e36275344cf6c1c5b529de3fe167c85fa, run 48776958192.
- Validation additionnelle signée (package, SDK cible 36, versions et permissions du manifeste via bundletool) : 5a2e248129015820172694dd63008861f6d42755, run 48777106187. Clé JKS et Firebase release réutilisés par Actions. Aucun changement sur la livraison FCM du Worker.
- Points ouverts : test matériel et réception FCM réelle, parité, URL et parcours de suppression de compte, politique et déclarations. Voir ANDROID_PARITY.md et GOOGLE_PLAY.md.

### Résultat de la compilation

- Runs 48776958192 et 48777106187 réussis avec Flutter 3.50.2, Temurin 21, Gradle 9.5.0, AGP 9.3.1 et plugin Kotlin Android 2.4.20 déclaré par le gabarit. Lint release actif. Firebase Core 5.2.0 et Messaging 17.1.0 résolus.
- [MindAndDays-Play-signed](https://github.com/aymeric5137-prog/Nous/actions/runs/48777106187/artifacts/16518249673) contient `MindAndDays-0.7.0-301.aab`. Package `app.aftech.minddays`, cible API 36, minimum API 24. Code 301 issu du run 3, première tentative. Pour une mise à jour, utiliser un nouveau run et un code supérieur à tout code déjà importé.
- JAR vérifié, certificat d’importation vérifié contre le JKS alias `minddays` (SHA-256 `6d6bd1cb3fa7c0eb8de075d7da1299e8677fc74399c515afd4f8fe35dbe4a413`). SHA-256 du fichier AAB `2ae89dbad382042aa1e51be1ec49876b38477197e94bafeb69e81d60117b5d6c`.
- Manifeste fusionné contrôlé : `ACCESS_COARSE_LOCATION`, `ACCESS_NETWORK_STATE`, `INTERNET`, `POST_NOTIFICATIONS`, `WAKE_LOCK`, `app.aftech.minddays.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` et `com.google.android.c2dm.permission.RECEIVE`. Aucun `AD_ID`, accès GPS en arrière-plan, caméra, microphone ou permission Health Connect détecté.
- Les 42 tests serveur et la migration SQLite ont été reconfirmés à partir du run 48541888823. Validation sur appareil et acceptation dans Google Play Console restent à confirmer.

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


## Filtre strict et modification avec consentement — 8 décembre 2026
- Branche `planning-filtre-pastilles`. Sélection d’un prénom : uniquement les rendez-vous de la personne et ses couleurs, même si plusieurs personnes participent. Cycle personnel rose conservé en repère ; règles partagées du partenaire filtrées selon son prénom. Repas et vacances n’ajoutent plus de pastilles artificielles de chaque membre ; visibles dans Tous.
- Paramètres > Mon planning > Modifier nos rendez-vous : chaque partenaire peut autoriser ou révoquer indépendamment la modification de ses rendez-vous partagés. Autorisation stockée par propriétaire et couple, désactivée par défaut, vérifiée atomiquement lors de l’écriture. Rendez-vous privés, suppression, anniversaires et sources externes non délégués. Les participants sont cochés par prénom dans le formulaire et affichés sur les cartes.
- Syntaxe et contrôles isolés filtre, couleurs et droits réussis. Test D1 réel et deux comptes sur mobile restant. Pas de publication sans accord.


## Simplification des journées du planning — 8 décembre 2026
- Appui simple sur une date : sélection et liste des rendez-vous sous le calendrier, sans fenêtre redondante. Un seul bouton « ＋ Ajouter un rendez-vous » dans l’en-tête du jour ; formulaire prérempli avec date et personne filtrée. Appui long sur la date : ajout direct. Appui sur un rendez-vous existant : modification si autorisée.
- Contrôles de syntaxe et test isolé de préremplissage date/personne réussis. Test mobile restant ; branche `planning-filtre-pastilles`, non publiée.


## Deux agendas distincts — 8 décembre 2026
- Rendez-vous & cycle : rendez-vous, anniversaires et suivi menstruel selon consentement ; aucun repas, horaire professionnel, garde, horaire scolaire ni vacances.
- Travail & garde : horaires professionnels et données nounou synchronisées en lecture seule. École et vacances accessibles dans une section repliée, sans pastilles dans le calendrier principal. Ajout et modification des horaires professionnels, filtres et vues indépendants. Les enregistrements existants restent dans la même base sans migration ni duplication.
- Accueil : deux aperçus commutables Rendez-vous / Travail & garde, repas dans leur carte séparée. Appui long sur une date : ajout uniquement, même si des rendez-vous existent. Modification depuis la liste située dessous, sans autre fenêtre intermédiaire.
- Syntaxe et classement des huit cas vérifiés ; tests réels sur téléphone et D1 à faire. Accord utilisateur pour intégrer sur main et publier toutes les corrections de la branche. Version cible : 2026-12-08-deux-agendas-v14. Déploiement Cloudflare à confirmer.


## Cycle et filtre par personne — 8 décembre 2026
- Corrige la règle V14 : le cycle personnel ne reste plus affiché lorsqu’un autre membre est sélectionné. Les règles réelles et estimées ne sont visibles que dans Tous ou le filtre de leur propriétaire ; le partage existant reste soumis au consentement. Même filtre sur l’accueil, les lignes de l’agenda et les pastilles. Ne pas coder en dur les prénoms : utiliser l’identifiant du compte, même si son nom affiché est « À définir ».
- Huit cas de filtrage et syntaxe des scripts validés. Branche `cycle-filtre-personnel`, non publiée ; test mobile restant.


## Anniversaires simplifiés — 8 décembre 2026
- Formulaire : prénom, nom facultatif, date, rappel Jour J / J-2 + Jour J / J-3 + Jour J / aucun. Ajout partagé en couple, privé en solo. Anciennes dates conservées et anciens délais compatibles. Emoji 🎉 dans le planning et sur l'accueil ; petites suggestions de message, appel ou cadeau sans questionnaire ni suivi imposé.
- Rappels visibles sur l'accueil lorsque la date approche ; prise en charge J-2/J-3 par le service push existant, sous réserve d'activation et de déploiement. Syntaxe et six cas de rappel vérifiés. Branche `cycle-filtre-personnel`, non publiée ; test mobile et push réel restant.


## Sélection des repas plus lisible — 8 décembre 2026
- Repas libre en premier, champ visible et modifiable, puis portions et section recettes repliable. Recherche par nom, catégories et sous-types en déroulants aérés, sélection verte contrastée (thème clair et nuit). Entrées chaudes/froides classées à partir de la catégorie, du titre et du temps de cuisson si disponible ; classement indicatif. Toutes les recettes admissibles d’une catégorie sélectionnée sont affichées, sous réserve des préférences alimentaires et du sous-type. La fonction Vider le frigo reste disponible à part.
- Récapitulatif de la sélection et action d’enregistrement à portée de main. Recettes, portions et synchronisation panier conservées. Tests de syntaxe du script rendu et de recherche/classification réussis. Branche `cycle-filtre-personnel`, non publiée ; test tactile et visuel restant.


## Courses et astuces du placard — 8 décembre 2026
- Liste de courses : swipe gauche révèle une poubelle, suppression uniquement après appui sur cette action, swipe droite referme, appui normal valide l'article, appui sur quantité ouvre son édition. Appui long supprimé. Tests isolés de gestes gauche/droite, défilement vertical et prévention du clic après swipe réussis.
- Réserves : 13 fiches pratiques, astuce tournante quotidienne, filtre frigo/congélateur/placard, sources Anses, FoodSafety.gov et University of Minnesota Extension. Conseils antimites et durées indicatives distinguées des dates fabricant. Correction du signe du calcul des jours avant péremption.
- Syntaxe et contrôles des fiches réussis. Test tactile réel, rendu mobile, données D1 et déploiement restent à vérifier. Branche cycle-filtre-personnel non publiée.


## Nos réserves, espace indépendant — 8 décembre 2026
- À table : trois accès distincts Nos menus, Nos courses, Nos réserves. Réserves avec filtres Tout / Frigo / Congélateur / Placard, ajout direct et appui sur aliment pour modifier nom, quantité, rangement, date, DLC/DDM ou priorité, et retrait confirmé.
- Modification des aliments du foyer partagé autorisée aux membres du couple, données privées réservées à leur propriétaire ; route dédiée limitée aux entrées stock, sans migration ni duplication. Astuces conservées.
- Syntaxe et contrôles simulés d'édition, date invalide, retrait et absence d'accès réussis ; tests D1 et téléphone restant.

## Publication V15 — 8 décembre 2026
- Accord utilisateur pour intégrer sur main toutes les corrections de cycle-filtre-personnel : filtre strict du cycle, anniversaires, menus, swipe, astuces et réserves indépendantes. Version cible : 2026-12-08-reserves-menus-v15. Déploiement Cloudflare et validation réelle à confirmer.


## V16 — Ma boîte à outils et réserves intelligentes — 8 décembre 2026
- Nouvelle branche `boite-outils-famille`, issue de V15. Accès Quotidien > Notre maison > Ma boîte à outils et Conseil de famille > Nos petites routines.
- Sept missions enfants et deux outils parents. Petite dent SVG animée, quatre cristaux, progression sans chiffres et durée choisie par le parent. Les autres missions utilisent un pictogramme animé. Pause, reprise, passage volontaire à l’étape suivante, réveil écran si compatible.
- Routines configurables et partagées par foyer : jours, heure, personnes, ordre, durée et nom des étapes. Rappel à l’accueil et rappel push via catégorie tâches si autorisée. Une validation par routine et par jour (pas de progression individuelle enregistrée pour chaque enfant).
- Réserves : repère dernier paquet, alerte accueil, ajout aux courses sans retrait et action Dernier utilisé avec confirmation, ajout d’abord puis retrait. Produits d’hygiène/entretien/enfants inclus. Les nouveaux articles issus des réserves sont identifiés dans la liste.
- On vide le frigo : accès indépendant, sélection libre, import des stocks disponibles, recettes classées par ingrédients manquants, priorité optionnelle aux produits à finir, détail, ajout des manquants aux courses et sélection de la recette dans les menus. Correspondances indicatives par nom ; vérifier quantités et dates.
- Pas de migration D1. Syntaxe intégrale des scripts et du Worker contrôlée, trois cas du repère dernier paquet vérifiés. Tests réels sur téléphone, notifications, D1 et recette/menus à effectuer. Déploiement Cloudflare non confirmé. Version cible : `2026-12-08-boite-outils-v16`.


## V17 — Compléments de la boîte à outils et anti-gaspi — 8 décembre 2026
- Basée sur la V16 déjà intégrée dans main a53304d. Conserve les missions, routines programmées par foyer, rappels, derniers paquets et courses intelligentes ; ne pas fusionner les anciennes branches concurrentes en bloc.
- Ajout des outils parents (chrono/minuteur, respiration douce, ménage, pause, répartition des routines, vide-tête local par compte), accès direct depuis Quotidien et depuis la boîte à outils. Durées locales, arrêt des minuteurs en quittant le module.
- Anti-gaspi : sélection visuelle et recherche, mode restes et priorité par défaut, exclusion des ingrédients manuellement sélectionnés lors de la synchronisation du repas choisi. Correspondance indicative, quantités à vérifier.
- Syntaxe du script navigateur contrôlée et 9 assertions isolées réussies ; tests Node ajoutés. Suite npm, téléphone, D1 et push réels non vérifiés. Version cible 2026-12-08-boite-outils-complete-v17. Demande utilisateur de mise à disposition pour essai. Déploiement Cloudflare à confirmer.

## V18 — Missions visuelles
- Branche missions-visuelles-v18 ; scènes SVG originales en cinq états (avant, quatre étapes). Brossage chronométré par quatre zones, trois consignes par zone ; animation de brosse, salissures qui disparaissent, diamants et repère parent repliable. Durée parent existante conservée. Habillage, chaussures, toilette, rangement et cartable avancent sur confirmation de l’enfant ; calme reste chronométré. Aucun changement de données, routines et rappels existants conservés.
- Contrôle syntaxique des deux scripts navigateur et module app, cinq états distincts et SVG pour les sept missions, douze consignes distinctes, salissures 16→0 : réussis. Suite npm complète, rendu tactile, D1 et Cloudflare à vérifier. Accès réseau du conteneur indisponible. Accord explicite utilisateur pour déployer.

## V19 — Maison simplifiée et questionnaire familial (8 décembre 2026)
- Branche `maison-outils-v19`, basée sur main V18. Maison illustrée conservée. Sélection d'une pièce ou d'un prénom filtre la liste quotidienne sur place. Ajout direct, fréquence ponctuelle par défaut, réglages avancés repliés. Les anciennes vues restent dans Organiser la maison. Les tâches indispensables sont triées en premier ; mode minimum non destructif sur cet écran.
- Questionnaire proposé à la fin de la configuration des pièces/membres et aux foyers existants ; révisable. Objectif de temps par jour/semaine, catégories adaptées aux pièces, choix volontaires, responsable, fréquence, durée et priorité. Récapitulatif par personne et estimation hebdomadaire des tâches sélectionnées hors ponctuelles. Les routines existantes sont conservées et ne sont modifiées que sur choix explicite. Le brouillon est local à l'écran et perdu si l'on quitte la page ; amélioration restante.
- Placard ménager : 14 références courantes et ajout libre, usages, stock/presque vide/épuisé, ajout au panier à épuisement ou sur action manuelle ; fin des courses remet les produits correspondants en stock. Séparation des aliments lors du rangement, 10 conseils prudents recherchables et accès SOS nettoyage depuis la boîte à outils. Stock et plan via le stockage household existant, sans migration.
- Contrôles effectués : analyse syntaxique isolée du Worker, du gabarit et du script navigateur rendu ; trois assertions avec mocks sur épuisement, stock bas et réapprovisionnement ; cinq contrôles statiques sur préservation des routines, priorité, filtres, mode minimum, séparation des réserves. Pas de test mobile, D1 ou build complet. Aucune fusion ni publication. Autres idées de boîte à outils et liaison missions/tâches restent à développer.

- Accord explicite utilisateur pour intégrer et publier le 8 décembre 2026. Version cible `2026-12-08-maison-questionnaire-v19`. Tests de régression ajoutés au build ; exécution complète Cloudflare et validation sur téléphone à confirmer.

## Correctif accès boîte à outils
- Branche `toolbox-dedoublonnage` : une seule entrée de menu, en première carte du Quotidien, après les raccourcis Planning/Anniversaires ; accès redondants Maison et Conseil retirés. Les fonctions et données de missions/routines sont inchangées. Syntaxe et unicité de l’entrée vérifiées. Non publié.

- Accord utilisateur pour publication du correctif V19.1, le 8 décembre 2026 à 23 h 01. Version cible `2026-12-08-maison-outils-v19-1` ; confirmation Cloudflare et mobile restant à effectuer.

## Correctif V19.2
- Branche `toolbox-maison-unique` : choix utilisateur du 8 décembre à 23 h 01, accès unique via Notre maison, première carte. Fonctionnalités et données conservées. Syntaxe et unicité vérifiées ; pas encore publié. Version cible `2026-12-08-maison-outils-v19-2`.

## V20 — navigation directe (8 décembre 2026)
- Accord utilisateur pour publier : barre basse Accueil, Quotidien, Fruit défendu, Outils, Moi. Outils et outils parents partagent l'onglet actif. En couple, Messages devient une bulle dans l'en-tête à côté des paramètres, avec badge non-lus ; notifications et données préservées. Aucune carte boîte à outils dans Maison ou Quotidien. V19.2 intermédiaire non publiée. Version cible `2026-12-08-outils-navigation-v20`. Syntaxe et contrôles isolés de routage réussis ; tests mobile et build complet à confirmer.

## V21 — Vide-tête (branche `vide-tete-v21`)
- Raccourci cerveau Accueil, fenêtre texte. Note privée stockée localement comme l'ancien outil ; partage explicite du texte entier dans la conversation pour les couples. Solo : notes privées locales, pas d'organisation automatique à ce stade.
- Classement déterministe et prudent par règles/lexique, pas d'IA externe. Courses clairement reconnues ajoutées à la liste commune, doublons normalisés évités, produits cochés remis à acheter. Pensées ambiguës visibles sans action automatique. Le partenaire peut vérifier/corriger les courses dans la liste existante, cocher une partie des tâches suggérées et corriger leur texte. Tâches acceptées créées dans Maison, à son nom, ponctuelles, et message de réponse envoyé ; tâches restantes non réattribuées au déposant. Identifiants déterministes et batch D1 ; push via messagerie existante. Pas de notification de clôture ni d'automatisation repas/cadeaux/conseil à ce stade.
- Six cas de classement isolés réussis et syntaxe Worker/script navigateur vérifiée. Tests Node ajoutés ; build complet, comportement D1/push, rendu téléphone et concurrence non vérifiés. Version cible `2026-12-08-vide-tete-v21`. Non fusionnée/non publiée.

## V22 — reprise du 9 décembre 2026
- Branche `fluidite-v22`, descendante de `main` V20 et `vide-tete-v21`, comparaison sans divergence au moment de la reprise. Accord utilisateur de déploiement. PR #9. Version cible `2026-12-09-fluidite-v22`.
- Dictée facultative via reconnaissance vocale du navigateur ; menus illustrés défilants, recherche immédiate par nom, choix rapide ; corbeille directe par article et swipe conservé ; astuces de conservation recherchables par thème/produit ; surlignage commun des états ARIA et navigation.
- Vérification isolée de syntaxe du module app, du script navigateur et du Worker (imports non exécutés), 11 assertions de classement et présence réussies. Pas de suite npm complète ni de test réel sur D1, push, mobile ou Cloudflare. Rendez-vous et conseil de famille restent à automatiser, l'organisation solo reste locale ; ne pas fusionner `occasions-v19` en bloc (branche divergente).

## V23 — 9 décembre 2026
- Branche `vide-tete-cocon-v23` basée sur main V22 ; accord explicite de déploiement. Version cible `2026-12-09-vide-tete-cocon-v23`.
- Vide-tête : cerveau unique dans l’en-tête ; catégories proposées par règles locales, modifiables par le partenaire. Courses conservées ; prise en charge d’un rendez-vous sans date, choix ultérieur de date/heure/personnes et création dans le planning partagé ; sujets créés au conseil après validation. Historique partagé dédié, pagination et réponses directes ; notes privées locales. Les pensées ambiguës restent sans action automatique. Solo : notes locales, pas de classement automatique.
- Cocon : dessin existant inchangé (comparé à main), accès direct à une pièce, sélection de routines, filtre explicite, Qui fait quoi par pièce/personne, ancien questionnaire en option. Une routine distincte par personne pour « chacun sa tâche », une seule tâche commune pour le foyer ou rotation entre membres sélectionnés. Fréquence proposée, réglages facultatifs. Pas de migration de schéma, aucun effacement de données prévu.
- Réserves : menu frigo/congélateur/placard alimentaire/placard ménager, mêmes entrées et courses ; 18 fiches ménage détaillées et filtrables. Les deux catégories de stock restent séparées.
- Syntaxe Worker et script navigateur contrôlée en JS isolé ; 12 assertions (classement, négation, dessin, cerveau unique, routes, attribution, rotation, historique, notes privées, fiches) réussies. Build npm complet, base D1, push et rendu réel téléphone non testés. Publication Cloudflare à confirmer après fusion.

## V24 — navigation fluide (9 décembre 2026)
- Branche `navigation-fluide-v24` issue de main V23 ; cible `2026-12-09-navigation-fluide-v24`. Huit boutons directs dans Quotidien : Planning, Anniversaires, Menus, Courses, Réserves, Cocon, Conseil de famille, Anti-gaspillage ; autres raccourcis repliables. Les anciens hubs restent accessibles par leurs routes mais ne sont plus les passages ordinaires.
- Réserves directement sur inventaire alimentaire, bascule ménage sans retour au hub ; accès aux astuces. Conseil : sujets en cours directement visibles. Moi : accès directs à sommeil/médicaments/énergie/carnet/notes/quiz et autres espaces ; profils et cycle partagé conditionnel conservés. Outils parents lancés directement depuis Outils ; paramètres regroupés sur une page, retours explicites à l’espace principal. Aucun changement de schéma ni suppression de données.
- Syntaxe du module, scripts navigateur et Worker vérifiée ; 12 contrôles isolés réussis, dont simulation des huit boutons directs, racine active, dessin maison et fonction de verrouillage Safe Place strictement inchangés. Pas de test mobile, de suite npm complète ni de vérification Cloudflare. Les deux appuis maximum restent un objectif pour les fonctions courantes, pas une mesure de toutes les pages.

- Reprise V24 : contrôle indépendant du gabarit et des scripts navigateur, syntaxe isolée Worker/push, comparaison du dessin du cocon et du raccourci cerveau avec V23, huit routes directes vérifiées. Correction de l’accès facultatif au suivi du cycle dans Moi ; trois tests isolés réussis. Le clone local a échoué (DNS indisponible), donc pas de suite npm complète ni d’essai mobile/D1. La branche occasions-v19 a 72 commits de retard sur main V23 ; intégration séparée nécessaire.

## V25 — Nos occasions (9 décembre 2026)
- Portage ciblé depuis occasions-v19 sur main V24, sans fusion de la branche divergente. Accès direct Quotidien, Courses, Conseil et agenda ; cadeaux, courses exceptionnelles, menus, préparatifs, budget et archivage. Les cadeaux surprises ne sont pas partagés et sont exclus du budget commun. Validation côté serveur, lien événement de même confidentialité, stockage nous_entries existant sans migration. Ajout rapide et corbeille directe, détails facultatifs.
- Syntaxe du gabarit, navigateur et Worker vérifiée ; deux tests isolés (validation et confidentialité/totaux), cas URL positive omis faute de constructeur URL dans l’isolat. Suite npm, D1, téléphone et Cloudflare non vérifiés. Version cible 2026-12-09-occasions-v25.

## V26 — transition enfant (9 décembre 2026)
- Main V25 vérifié au commit `03fb8ab9804056bf8a91c7497a74c24ea94ab5fd` ; occasions déjà intégrées lors de la reprise, ne pas réimporter occasions-v19. Version publique non vérifiable depuis cet environnement.
- Branche `transition-enfant-v26` : ajout direct dans Outils > Enfants de « Encore un petit moment ». Choix de 1 à 15 minutes et du compagnon ; étape suivante libre, parcours à cinq repères, aucun chiffre dans la scène enfant, compte à rebours et pause/reprise dans les réglages parent. Calcul sur une échéance réelle, arrêt à la fermeture, animations réduites si préférence système. Aucun stockage ou changement de schéma ; pas de notification de fond.
- Contrôles isolés de syntaxe du module et du script navigateur, sept assertions de progression et bornes réussis. Fichier de tests Node ajouté. Pas d’exécution npm complète, ni validation D1/mobile/production. Branche non fusionnée.

- Accord explicite de publication V26 reçu le 9 décembre 2026 ; identifiant de version `2026-12-09-transition-enfant-v26`. Vérification de la production et tests complets restant à effectuer.

## Incident de publication V26 — 9 décembre 2026
- Main `45ce8219f2b8d517fd1f921219929dbfdb2e37c7` fusionné avec accord utilisateur, mais contrôle Cloudflare Workers Builds en échec. Les builds main V24 et V25 ont également échoué. Journaux détaillés privés Cloudflare non accessibles via GitHub.
- Deux tests obsolètes reproduits : accès direct parentToolsPage(cycleTab) et ouverture de pièce via go("room",r.key). Assertions adaptées aux comportements voulus, cinq tests rejoués avec succès dans un isolat JS. La suite Node complète et la cause exacte Cloudflare restent non confirmées ; ne pas modifier la configuration D1 sans diagnostic.

## V27 — retour aux illustrations (9 décembre 2026)
- Base main `baada88eb85895c277b3927c16d0ef5c69d3f04f`, dernier build Cloudflare V26 réussi (version 4d56e508). Demande de retrouver les dessins plutôt que les grandes émoticônes des items.
- Réutilisation des dessins d'origine moiArt (journal, repas, cadeau, plantes, etc.), maison via roomArt existant, dessins nouveaux assortis pour calendrier, panier, réserves, frigo, entretien, appareil photo, minuteur, papillon, batterie, météo et médicaments. Missions enfants avec aperçu de la scène, sans modifier les missions elles-mêmes. Accès directs et actions conservés. Les pictos fonctionnels restent en place.
- Syntaxe du gabarit et script contrôlée ; couverture de 31 routes et comparaison à la base du dessin maison, dailyPage et missionStory inchangés. Test ajouté ; suite Node et rendu réel non exécutés. Branche non fusionnée, publication à autoriser.

- Accord explicite de publication V27 reçu le 9 décembre 2026 ; version cible `2026-12-09-illustrations-v27`. Build Cloudflare et validation visuelle à confirmer.


## Notifications natives — 10 décembre 2026
- L'utilisateur confirme avoir renseigné FIREBASE_ANDROID_CONFIG (GitHub) et FCM_SERVICE_ACCOUNT (Cloudflare). Valeurs privées non lues ni vérifiées.
- Branche `native-push-ready` créée sur main 9e7e2a16099eff83298a722879ba6ecaffd0e35e : intégration de FCM aux notifications et rappels existants, migration D1 additive 0099, tests de validation et workflow isolé sans déploiement. Aucun changement de production. Contrôles serveur run 48541888823 ; résultats à confirmer.
- Client Flutter branche `flutter-android-preview`, V0.6.1+7 : compilation obligatoire avec configuration Firebase mindanddays, package Android existant. Run 48541756974. Tester notification, permissions, fermeture et déconnexion après activation serveur. Fusion, migration et déploiement soumis à accord explicite.

## 11 décembre 2026 — alerte administrative
- Branche `feature/admin-signup-email` : envoi après insertion d’un compte neuf, envoi utilisateur prioritaire, alerte non bloquante via waitUntil. Aucun changement de production. Une panne de transport peut faire perdre l’alerte (pas de file de reprise).

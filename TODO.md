# Tâches restantes
- [x] Intégrer les compléments V17 à partir de la V16 actuelle sans écrasement.
- [x] Vérifier syntaxe et 9 assertions isolées.
- [ ] Exécuter npm run check complet et tester Android/iOS, thèmes, D1, notifications réelles et synchronisation en couple/solo.
- [ ] Vérifier version Cloudflare et retour utilisateur.
- [ ] Ne pas fusionner en bloc les branches anciennes anti-gaspillage-reserves et boite-a-outils : fonctions reprises dans main/V17.
- [ ] Relire les vérifications antérieures de PROJECT_STATE.md.

- [x] V18 : sept missions visuelles, repère parent, progression manuelle des gestes.
- [x] V18 : syntaxe et contrôles isolés des scènes et consignes.
- [ ] V18 : npm run check complet, essai réel du brossage et des routines sur téléphone, confirmation Cloudflare.

- [x] V19 : simplifier la navigation Maison, questionnaire initial et révisable, priorités et estimation du temps, placard ménager et lien panier.
- [ ] V19 : tester le questionnaire réel sur téléphone et D1 (création, reprise, modification, foyers avec plusieurs enfants, plusieurs pièces et routines anciennes), les achats en couple/solo, thèmes et `npm run check` complet.
- [ ] V19 : envisager reprise du questionnaire interrompu après fermeture, répartition de la même tâche entre plusieurs enfants, rappels spécifiques, défis désencombrement et autres outils parents, lien direct missions/tâches. Non réalisés à ce stade.
- [ ] Attendre accord explicite de fusion et publication V19 ; vérifier que main n'a pas avancé avant intégration.

- [ ] Correctif boîte à outils : accord de publication reçu ; vérifier déploiement et tester sur téléphone.

- [ ] V19.2 : confirmer sur mobile l’accès Quotidien > Notre maison > Ma boîte à outils et la disparition de l’entrée directe. Publication à confirmer après accord.

- [ ] V20 : vérifier barre basse, bulle Messages, non-lus et notifications sur téléphone solo/couple et thèmes ; vérifier build et version Cloudflare. Accord reçu pour publier.

- [ ] V21 : accord explicite de publication, npm run check, tests D1 et téléphones sur deux comptes. Améliorer classement libre (quantités, catégories repas/cadeaux/conseil), organisation solo, suivi des tâches non prises et notification de clôture ; corriger les courses via liste existante. Pas de relance au déposant.
- [ ] Boîte à outils : réorganisation, favoris, mode vacances, activités, listes de départ, vêtements et journée faible énergie à concevoir. Transition enfant reprise en V26.

- [x] Accord de publication V21/V22 reçu le 9 décembre ; syntaxe et 11 assertions isolées vérifiées.
- [ ] V22 : vérifier build Cloudflare, dictée selon navigateur, suppression des produits Autres, filtres et contrastes sur téléphone, synchronisation D1/push réelle. Compléter rendez-vous à planifier, conseil de famille, historique et organisation solo du vide-tête ; la V22 actuelle ne les automatise pas intégralement.

- [x] V23 : rendez-vous, conseil de famille, historique partagé paginé, raccourci cerveau en haut, accès par pièce, choix multiple, regroupement des réserves et fiches ménage.
- [x] Accord de publication V23 reçu le 9 décembre ; syntaxe et 12 contrôles isolés réussis.
- [ ] V23 : npm run check complet, D1 et tests sur deux comptes/téléphones, dates et participants, notifications, historique ancien, multi-attribution et rotation, thèmes et navigation. Vérifier version Cloudflare. Organisation automatique des notes solo non réalisée (notes privées locales). Les sujets incertains restent sans action automatique. Une tâche commune est visible pour le foyer entier, pas un sous-groupe privé.

- [x] V24 : raccourcis principaux Quotidien, Moi, Outils, réserves directes et conseil ; retours simplifiés ; dessin du cocon et accès Safe Place préservés.
- [ ] V24 : tester les parcours et la lisibilité réels sur petit écran et tous les thèmes, compte solo/couple, historique de navigation et retours Android/iOS, suite npm complète et déploiement Cloudflare. Vérifier les raccourcis secondaires et mesurer les parcours réels avant d’affirmer que toutes les fonctions sont à deux appuis.

- [x] V24 : rétablir l’accès à l’activation volontaire du cycle ; vérifier la syntaxe et trois tests de régression isolés.
- [x] Réintégrer séparément les occasions : réalisé en V25 ; ne pas fusionner en bloc la branche ancienne.

- [x] V25 : portage ciblé des occasions et tests isolés partiels ; remplace la tâche de réintégration ci-dessus.
- [ ] V25 : vérifier sur deux comptes D1 que les surprises restent privées, panier et cadeaux, parcours mobile, suite npm (dont URL positive) et déploiement. Panier combiné dédoublonné, photos cadeau et budget privé par destinataire non réalisés.
- [ ] Flutter : conserver la branche native séparée, reprendre les nouvelles routes et vérifier notifications FCM réelles (configuration serveur et APK), ne pas fusionner les anciennes branches en bloc.

- [x] V26 : outil enfant « Encore un petit moment » intégré sur branche dédiée (progression visuelle, 1–15 min, choix du compagnon et prochaine étape). Contrôles isolés de progression et syntaxe réussis.
- [ ] V26 : tester sur téléphone, pause/reprise, changement d’onglet, fermeture, lisibilité des thèmes, comportement de l’accessibilité et suite npm complète. Fusion/publication après accord et contrôle du main.

- Accord explicite de publication V26 reçu le 9 décembre 2026 ; identifiant de version `2026-12-09-transition-enfant-v26`. Vérification de la production et tests complets restant à effectuer.

- [x] Correctif de deux tests de régression obsolètes (maison et outils parents), cinq contrôles isolés réussis.
- [ ] Confirmer le nouveau build Cloudflare ; en cas d'échec, récupérer le journal détaillé. Vérifier la version servie et exécuter npm run check complet.

- [x] V27 : rétablir les illustrations des cartes de navigation, conserver les accès directs.
- [ ] V27 : vérifier rendu mobile et thème nuit, contrôle Cloudflare après accord de publication.

- Accord explicite de publication V27 reçu le 9 décembre 2026 ; version cible `2026-12-09-illustrations-v27`. Build Cloudflare et validation visuelle à confirmer.

- [ ] Alerte inscription : exécuter npm run check, tester inscription et doublon avec transport simulé, vérifier réception Zoho après autorisation de déploiement. Aucun test réel de livraison effectué.

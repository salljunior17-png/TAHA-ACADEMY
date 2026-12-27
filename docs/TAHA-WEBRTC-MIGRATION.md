# TAHA Academy — préparation du moteur d'appels WebRTC

## Objectif
Remplacer progressivement le moteur Jitsi des cours TAHA par un moteur WebRTC intégré à l'interface TAHA Academy, sans Zoom, Google Meet ni application externe.

## État vérifié
- Le client de cours `taha-online-calls.js` charge actuellement `https://meet.jit.si/external_api.js` et crée une instance `JitsiMeetExternalAPI`.
- La page charge le client avec `taha-online-calls.js?v=41`.
- Le projet Supabase possède déjà les tables `taha_call_rooms`, `taha_call_invites` et `taha_call_join_requests`, ainsi qu'une Edge Function `call-join-gateway`.
- La table `taha_messenger_calls` sert au cycle d'appel Messenger (sonnerie/acceptation/fin) mais le client inspecté ne contient pas de moteur `RTCPeerConnection` complet. Elle ne doit pas être réutilisée telle quelle pour les cours.
- Les politiques RLS des salles de cours limitent la lecture aux administrateurs TAHA et aux élèves/parents autorisés. Les écritures de salles sont réservées à l'administrateur.

## Architecture cible
1. Interface TAHA existante conservée : écran d'appel, contrôles, réduction/retour au tableau de bord et historique.
2. WebRTC dans le navigateur : caméra, microphone, haut-parleur, bascule caméra quand l'appareil le permet.
3. Supabase Realtime/Edge Functions : signalisation authentifiée (offres, réponses, ICE, présence et état de salle), avec tables et politiques dédiées; aucune clé service-role dans le navigateur.
4. Appels de groupe 10–20 participants : SFU requis pour une expérience fiable. Le modèle mesh pair-à-pair n'est pas retenu pour une salle de cette taille.
5. TURN : nécessaire pour améliorer la connectivité derrière NAT, réseaux mobiles et pare-feu.
6. Partage d'écran : activé uniquement sur les navigateurs/appareils qui exposent réellement l'API; limitations iOS/Android documentées dans l'interface.

## Plan d'implémentation sécurisé
- Étape A — audit et préparation (ce document), réalisée sur la branche `prep/taha-webrtc-migration`.
- Étape B0 — ajout d’un premier adaptateur client isolé `taha-webrtc-engine.js` basé sur LiveKit Client/WebRTC : connexion à un SFU via jeton éphémère, publication micro/caméra, abonnement aux pistes, commandes micro/caméra/partage d’écran et déconnexion. Le fichier n’est volontairement pas encore chargé par `index.html` et ne peut pas se connecter tant que le SFU et l’Edge Function de jetons ne sont pas provisionnés.
- Étape B — choisir et provisionner le SFU et le TURN; valider les limites/prix avant toute bascule. L’adaptateur actuel cible LiveKit, mais aucun serveur LiveKit ni secret de production n’a été créé. Le logiciel SFU open source peut être gratuit, mais l'hébergement et le trafic ne sont pas garantis gratuits.
- Étape C — ajouter un moteur expérimental dans un fichier séparé et des ressources de signalisation dédiées; garder Jitsi comme solution de secours pendant les essais.
- Étape D — tests à deux appareils (iPhone Safari, Android Chrome, ordinateur), puis tests de groupe progressifs (3, 5, 10, jusqu'à 20).
- Étape E — bascule de production uniquement après validation, sauvegarde et accord explicite du propriétaire.

## Invariants de sécurité et de données
- Ne pas modifier ni supprimer les dossiers élèves, leçons, paiements, preuves, documents ou messages.
- Ne pas toucher aux tables Messenger pour le moteur de cours.
- Authentifier chaque participant et vérifier son appartenance à la salle côté serveur.
- Appliquer RLS aux nouvelles tables exposées; limiter les messages et la taille des SDP/ICE; expirer et nettoyer les sessions terminées.
- Ne jamais exposer une clé service-role ou un secret SFU dans le navigateur.

## Limite connue
Sans SFU hébergé et TURN fiable, on peut préparer et tester un prototype WebRTC, mais on ne peut pas promettre des cours de groupe fiables de 10 à 20 personnes ni une disponibilité de type application native à coût nul.


## Étape B1 — préparation du service de jetons
- Ajout du fichier isolé `supabase/functions/taha-livekit-token/index.ts` sur la branche de préparation.
- Le client `taha-webrtc-engine.js` sait maintenant appeler ce point d’accès avec la session TAHA et utiliser le jeton LiveKit renvoyé; il reste volontairement non chargé par la page tant que les services et les tests ne sont pas prêts.
- Le service vérifie le JWT Supabase côté serveur, le rôle TAHA, le statut actif du dossier élève, l'affectation à une salle personnelle et le jeton d'invitation non révoqué/non expiré.
- Il génère un jeton LiveKit de courte durée (10 minutes) avec une identité opaque et les droits de publication/abonnement nécessaires.
- Les secrets LiveKit restent exclusivement côté serveur : `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`.
- La fonction n'est PAS déployée et aucun secret LiveKit n'a été créé. Elle répondra volontairement « service non configuré » tant que l'infrastructure SFU et les secrets ne sont pas provisionnés.
- Aucun changement de base de données, de politique RLS, de dossier élève ou de contenu de production n'a été effectué.

## Travail restant avant activation
1. Choisir et provisionner un serveur LiveKit accessible publiquement avec DNS/TLS, ports WebRTC et TURN.
2. Ajouter les trois secrets LiveKit au coffre de secrets Supabase.
3. Déployer et tester la fonction de jetons.
4. Adapter l'interface actuelle pour demander le jeton et connecter le client LiveKit, sans charger Jitsi dans le prototype.
5. Tester d'abord deux appareils, puis 3/5/10/20 participants; vérifier les contrôles et le comportement du bouton Retour.
6. Basculer la production uniquement après validation et accord explicite.

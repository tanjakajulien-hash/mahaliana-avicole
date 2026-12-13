# Mahaliana Avicole 5.0 • Synchroniser mon ordinateur et mon téléphone

Le salaire reste une dépense manuelle. L’agenda et les calculs de la version 4.1 sont conservés. Le premier appareil doit être celui qui contient les données de référence.

## 1. Garder les données et mettre à jour GitHub

1. Sur l’ordinateur, ouvrez [Mahaliana](https://tanjakajulien-hash.github.io/mahaliana-avicole/). Cliquez sur **Transfert → Exporter ma ferme**. Gardez ce fichier JSON privé. Faites de même sur le téléphone si vous y avez d’autres saisies. Ne désinstallez rien et ne videz pas le stockage.
2. Décompressez la mise à jour. Ouvrez [le dépôt](https://github.com/tanjakajulien-hash/mahaliana-avicole). Dans **Code → Add file → Upload files**, déposez les trois fichiers app.js, sw.js et README.md au même niveau que index.html. Validez sur la branche publiée avec **Commit changes**. Ne déposez jamais vos fichiers JSON de ferme, comptes, mots de passe ou clés privées sur GitHub.
3. Après publication, ouvrez l’application habituelle en ligne, refermez-la puis rouvrez-la. Vérifiez **Version 5.0** sur les deux appareils. Depuis la 4.1, vous pouvez utiliser Réglages → Vérifier les mises à jour. Gardez le même profil de navigateur et la même adresse.
4. Vérifiez les lots sur l’ordinateur. Ne choisissez pas une ferme vide si vos données sont sur un autre appareil. Jusqu’à la connexion, les deux appareils fonctionnent indépendamment.

## 2. Créer un projet Firebase sur l’ordinateur

1. Ouvrez [Firebase Console](https://console.firebase.google.com/) avec votre compte Google. Créez un projet **dédié uniquement à Mahaliana**. Restez sur Spark, sans activer de compte de facturation. Google Analytics n’est pas nécessaire.
2. Ouvrez **Authentication → Commencer → Mode de connexion**. Activez **Adresse e-mail / Mot de passe**, puis enregistrez. Dans **Utilisateurs → Ajouter un utilisateur**, créez un seul utilisateur avec votre adresse et un mot de passe dédié. Ce mot de passe est celui de la ferme. Gardez-le privé.
3. Dans **Firestore Database → Créer une base de données**, sélectionnez Standard, la base (default), une région adaptée et **mode production**. Ne choisissez pas le mode test. Le refus de lecture initial est normal.
4. Dans la vue d’ensemble du projet, ajoutez une application Web avec le bouton **</>**. Nommez-la Mahaliana. Laissez Firebase Hosting désactivé puisque GitHub Pages héberge déjà le site.
5. Dans les instructions du SDK, copiez le bloc qui commence par **const firebaseConfig = {** et se termine par **};**. Vous pouvez le retrouver dans Paramètres du projet → Général → Vos applications → Configuration. Il ne faut pas télécharger de clé de compte de service.

## 3. Activer la copie en ligne sur l’ordinateur

1. Dans Mahaliana, cliquez sur **Activer la synchronisation**. Collez le bloc Web, puis **Enregistrer**. Saisissez l’adresse et le mot de passe de l’utilisateur créé en étape 2. Une fois connecté, cliquez sur le bandeau en haut si le menu est fermé.
2. Si **Vérifier les règles Firestore** apparaît, c’est attendu au premier passage. Cliquez sur **Règles Firestore → Copier**. L’application prépare les règles avec l’identifiant de votre utilisateur.
3. Dans le projet Firebase dédié, ouvrez **Firestore Database → Règles**. Remplacez tout le texte de l’éditeur par les règles copiées. Cliquez sur **Publier**. Ces règles réservent l’accès au document à votre compte. Ne les appliquez pas à un projet déjà utilisé par ailleurs.
4. Revenez dans Mahaliana et rechargez la page. Si besoin, attendez la prise en compte des règles puis réessayez. Cliquez sur **Choisir la première copie**. Vérifiez les nombres de lots et d’opérations. Sur l’appareil de référence, choisissez **Envoyer ma ferme en ligne** puis confirmez.
5. Attendez **Synchronisé**. Cliquez dessus puis sur **Code du deuxième appareil → Copier**. Envoyez ce petit texte à votre téléphone par un canal personnel. Il contient uniquement la configuration Web, aucune donnée de la ferme et aucun mot de passe.

## 4. Connecter le téléphone

1. Depuis l’icône habituelle, ouvrez **Activer la synchronisation**. Collez le code du deuxième appareil et enregistrez. Utilisez le même compte de ferme. Ne créez pas un deuxième projet.
2. Appuyez sur **Choisir la première copie → Utiliser la copie en ligne**. Vérifiez les nombres affichés avant de confirmer. Si le téléphone propose seulement « Envoyer ma ferme en ligne », arrêtez-vous et vérifiez le projet et le compte.
3. Fermez les formulaires ouverts. Contrôlez la liste des lots, les ventes et les dépenses. Sur l’ordinateur, créez un rappel de test, attendez « Synchronisé » puis vérifiez-le sur le téléphone. Supprimez ce rappel de test depuis le téléphone et vérifiez sa disparition sur l’ordinateur.

## 5. Au quotidien

- Laissez l’application ouverte jusqu’à **Synchronisé** avant de changer d’appareil. Un formulaire en cours retarde la réception pour préserver votre saisie. Utilisez un onglet par appareil.
- Sans réseau, les données restent sur cet appareil. Une fois Internet revenu, laissez le logiciel ouvert. Si le chargement des bibliothèques en ligne a échoué, rechargez la page. Vérifiez en mode avion sur vos appareils avant de compter sur le fonctionnement hors ligne.
- Si vous voyez **Deux copies à comparer**, exportez les deux fichiers avant de choisir la version à conserver. Les copies entières ne fusionnent pas. Ressaisissez les différences utiles. Une copie locale écrasée par un choix explicite est conservée dans Transfert → Récupérer la copie avant import.
- Une suppression synchronisée se propage aux deux appareils. Gardez des sauvegardes JSON régulières hors du site. Un import peut aussi remplacer la copie en ligne. La limite de cette version est d’environ 850 000 octets par ferme. Surveillez les quotas du projet.
- Réservez cette version à vos appareils personnels. Déconnecter cet appareil arrête les échanges et laisse la ferme locale accessible. Le mode démo ne synchronise pas ses données. Les alertes externes au calendrier restent indépendantes.

## Références

- [Authentication par mot de passe](https://firebase.google.com/docs/auth/web/password-auth)
- [Configuration Web](https://firebase.google.com/docs/web/alt-setup)
- [Règles de sécurité](https://firebase.google.com/docs/firestore/security/rules-conditions)
- [Écoute des changements](https://firebase.google.com/docs/firestore/query-data/listen)
- [Transactions](https://firebase.google.com/docs/firestore/manage-data/transactions)
- [Tarifs et quotas](https://firebase.google.com/pricing)

## Utilisation au quotidien

- Sélectionnez votre lot sur l’accueil. Utilisez « + Dépense » pour saisir le montant payé et la catégorie. La date du jour est proposée et la note est facultative. Plusieurs dépenses par jour sont possibles.
- Utilisez « + Poids moyen » lorsque vous pesez vos poulets. Entrez le poids vif moyen en kg par poulet destiné à la vente. Pour 850 g, saisissez 0,850 kg. Une nouvelle pesée à la même date conserve les autres rubriques du journal.
- Pour conserver une partie du lot, touchez « Tout le lot » sous le prix et indiquez uniquement le nombre à vendre. Exemple pour 20 sujets dont 12 pondeuses conservées, choisissez 8. Ce nombre reste fixe tant que l’effectif le permet. Vérifiez-le après une vente ou un décès. Revenez à « Utiliser tout le lot » pour suivre automatiquement l’effectif vivant.
- Ajoutez les recettes d’œufs ou de viande par « + Vente ». Pour une vente partielle de poulets, corrigez aussi l’effectif dans Mes lots → Modifier. « Lot vendu » clôture tout le lot et ses rappels.

## Comprendre le seuil du jour

Le montant à couvrir est le total des dépenses saisies à ce jour, diminué de toutes les ventes du lot. Le seuil par kg vif correspond à ce montant divisé par le nombre à vendre multiplié par le poids moyen, soit solde ÷ (nombre × poids). Les prix sont arrondis à l’ariary supérieur. Une majoration facultative peut être réglée dans la fiche du lot.

Exemple fictif. 500 000 Ar de charges dont salaires, moins 100 000 Ar de ventes d’œufs, donnent 400 000 Ar à couvrir. Pour 8 poulets de 2 kg, le seuil est 400 000 ÷ 16 = 25 000 Ar/kg vif. Ce scénario suppose que ces 8 poulets couvrent tout le solde, même si vous gardez des pondeuses. Il ne tient compte ni des frais à venir ni du rendement en carcasse.

Le coût moyen par œuf divise toutes les charges par les œufs utilisables cumulés. Pour les lots mixtes, c’est un scénario séparé. Ne l’additionnez pas au seuil viande. Le journal est facultatif pour le calcul au kg, mais nécessaire pour le coût des œufs.

## Première utilisation

- Essayez la démo depuis les réglages. Elle est indépendante. Quittez-la avant vos vraies saisies.
- Créez un lot par groupe et par objectif. Indiquez sa date d’arrivée réelle. Enregistrez le prix d’achat séparément dans Caisse. Modifiez l’effectif après les ventes partielles. Les décès inscrits au journal sont déduits automatiquement.
- Caisse permet de saisir chaque achat, aliment, soin, transport, autre charge ou vente. Touchez une ligne pour la corriger. Le CSV contient toutes les opérations manuelles, y compris les salaires saisis.
- Pour enregistrer un salaire, ouvrez Accueil → + Dépense → Salaire. Indiquez le montant réellement payé, la date et éventuellement le nom de la personne. Pour corriger une saisie, ouvrez Caisse puis touchez la ligne concernée.
- Choisissez un lot précis ou « Charge commune » pour partager la dépense à parts égales entre les lots présents à la date du paiement. Sans lot présent, la charge commune reste au bilan global. Les anciens montants calculés automatiquement ne sont plus inclus, même pour les périodes passées. Saisissez seulement les paiements réels absents de la caisse. Les écritures manuelles existantes restent comptées.
## Agenda

Dans Agenda → Ajouter, choisissez le lot. Exemple de saisie uniquement, sans valeur de protocole vétérinaire. Saisissez Vaccin au 9 janvier, intervalle 2, unité Mois. Le calendrier génère le 9 mars, puis le 9 mai, et continue tant que le lot est actif. Utilisez + 1 an pour étendre la vue. Un départ au 31 utilise le dernier jour des mois plus courts puis reprend le 31 quand il existe. L’intervalle 0 crée une tâche unique.

La suite facultative crée un second rappel après chaque date prévue, avec le délai choisi. Pour une tâche liée à la date réelle d’un soin décalé, créez un rappel ponctuel. Faites valider tout programme sanitaire par un vétérinaire. Cochez chaque tâche réalisée. Une modification de série peut réinitialiser les coches. « Lot vendu » arrête les rappels du lot, conserve ses programmes et permet d’enregistrer une dernière vente. Réactiver le lot reprend son calendrier depuis l’origine.

Les alertes de cette application apparaissent à l’ouverture. Pour les notifications téléphone fermé, exportez le calendrier .ics depuis Agenda. Il contient les tâches non cochées du filtre choisi sur les 12 mois à venir à 8 h locales. Utilisez un calendrier séparé. Avec Google Agenda, transférez le fichier sur ordinateur puis importez-le via Paramètres → Importer et exporter. Activez les notifications du calendrier sur téléphone et vérifiez un premier rappel. Aide officielle https://support.google.com/calendar/answer/37118?hl=fr

L’import est une copie indépendante. Supprimez uniquement le calendrier dédié aux anciens rappels puis réimportez une copie à jour après une vente, une modification et avant la fin des douze mois. Aucun changement n’est transmis automatiquement au calendrier externe.

### Âge et poids

Dans Mes lots, saisissez les semaines complètes et les jours supplémentaires à l’arrivée. Laissez les deux champs vides si l’âge est inconnu. Si vos poulets avaient quatre semaines à leur arrivée il y a 28 jours, l’âge affiché est de huit semaines. Pour un lot déjà présent, utilisez sa date d’arrivée réelle. Le calcul d’âge s’arrête le jour de la vente.
Mahaliana Avicole - Version 5.0

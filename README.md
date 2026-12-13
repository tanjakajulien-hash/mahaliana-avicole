# Mahaliana Avicole • Version simple 4.1

## Mettre à jour une installation existante

1. Depuis chaque appareil, ouvrez Accueil → Transfert → Exporter ma ferme. Conservez les fichiers JSON hors du dépôt. Si les appareils ont des données différentes, sauvegardez les deux séparément.
2. Décompressez la mise à jour. Sur GitHub, ouvrez le dépôt existant, onglet Code, sur la branche publiée. Utilisez Add file → Upload files. Déposez app.js, sw.js et README.md ensemble, directement à côté de index.html. Ne supprimez aucun autre fichier. Validez avec Commit changes sur la même branche.
3. Attendez la publication puis ouvrez l’adresse habituelle avec Internet. Refermez et relancez l’application sur chaque appareil. Vérifiez la mention « Version simple 4.1 » sous l’illustration. Si nécessaire, rechargez une deuxième fois. Gardez le même navigateur, le même profil et la même adresse. N’effacez pas les données du site.
4. Contrôlez vos lots et vos montants. Si la liste est vide, vérifiez d’abord le profil et l’adresse, puis utilisez Transfert → Importer ma ferme avec le bon fichier si nécessaire. Les anciennes prévisions ne participent plus aux prix. Vérifiez le nombre de poulets à vendre pour chaque lot mixte.

## Utilisation au quotidien

- Sélectionnez votre lot sur l’accueil. Utilisez « + Dépense » pour saisir le montant payé et la catégorie. La date du jour est proposée et la note est facultative. Plusieurs dépenses par jour sont possibles.
- Utilisez « + Poids moyen » lorsque vous pesez vos poulets. Entrez le poids vif moyen en kg par poulet destiné à la vente. Pour 850 g, saisissez 0,850 kg. Une nouvelle pesée à la même date conserve les autres rubriques du journal.
- Pour conserver une partie du lot, touchez « Tout le lot » sous le prix et indiquez uniquement le nombre à vendre. Exemple pour 20 sujets dont 12 pondeuses conservées, choisissez 8. Ce nombre reste fixe tant que l’effectif le permet. Vérifiez-le après une vente ou un décès. Revenez à « Utiliser tout le lot » pour suivre automatiquement l’effectif vivant.
- Ajoutez les recettes d’œufs ou de viande par « + Vente ». Pour une vente partielle de poulets, corrigez aussi l’effectif dans Mes lots → Modifier. « Lot vendu » clôture tout le lot et ses rappels.

## Comprendre le seuil du jour

Le montant à couvrir est le total des dépenses saisies à ce jour, diminué de toutes les ventes du lot. Le seuil par kg vif correspond à ce montant divisé par le nombre à vendre multiplié par le poids moyen, soit solde ÷ (nombre × poids). Les prix sont arrondis à l’ariary supérieur. Une majoration facultative peut être réglée dans la fiche du lot.

Exemple fictif. 500 000 Ar de charges dont salaires, moins 100 000 Ar de ventes d’œufs, donnent 400 000 Ar à couvrir. Pour 8 poulets de 2 kg, le seuil est 400 000 ÷ 16 = 25 000 Ar/kg vif. Ce scénario suppose que ces 8 poulets couvrent tout le solde, même si vous gardez des pondeuses. Il ne tient compte ni des frais à venir ni du rendement en carcasse.

Le coût moyen par œuf divise toutes les charges par les œufs utilisables cumulés. Pour les lots mixtes, c’est un scénario séparé. Ne l’additionnez pas au seuil viande. Le journal est facultatif pour le calcul au kg, mais nécessaire pour le coût des œufs.

## Un téléphone et un ordinateur

Ouvrez la même adresse HTTPS sur chaque appareil avec Internet. Sur ordinateur, ajoutez la page aux favoris. Utilisez toujours le même navigateur et le même profil. Sur téléphone, utilisez l’icône installée. Vérifiez le fonctionnement en mode avion avant d’aller à la ferme. Ne videz pas les données du site et évitez la navigation privée.

Aucun compte dans l’application. Vos données sont enregistrées localement et ne sont pas envoyées à GitHub. Le site public contient seulement le logiciel. Ne mettez jamais de données privées, de JSON de sauvegarde ou de CSV sur GitHub.

1. Saisissez les données sur le téléphone puis choisissez Accueil → Transfert → Exporter ma ferme.
2. Copiez le fichier JSON sur l’ordinateur, par exemple avec un câble USB.
3. Sur l’ordinateur, ouvrez Transfert → Importer ma ferme et choisissez le fichier. Comparez les dates et les volumes avant de confirmer.
4. Si vous faites des modifications sur l’ordinateur, répétez le transfert dans l’autre sens avant de reprendre la saisie sur téléphone.

Chaque import remplace les données locales. Les modifications indépendantes ne sont pas fusionnées. Une copie de l’état local précédent est conservée lors du remplacement d’une base existante. Pour la récupérer, ouvrez Transfert → Récupérer la copie avant import. Conservez aussi des fichiers JSON datés ailleurs. L’application accepte les sauvegardes de ferme des versions précédentes. Les messages d’employés et les comptes de la V3 ne sont pas inclus.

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

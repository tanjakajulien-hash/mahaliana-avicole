# Mahaliana • Ferme avicole

Application web en français pour un téléphone. Les données restent dans le navigateur de cet appareil. Aucun compte, serveur de données ou abonnement requis.

## Publier avec GitHub Pages depuis un ordinateur

1. Décompressez le ZIP. Ouvrez https://github.com/new et créez un dépôt public nommé par exemple mahaliana-avicole. Le code sera public. N’y ajoutez jamais vos fichiers de sauvegarde ou de comptabilité.
2. Choisissez « uploading an existing file » ou « Add file → Upload files ». Déposez tous les fichiers extraits directement à la racine. On doit voir index.html, app.js, sw.js, paysage.svg, manifest.webmanifest, 192.png et 512.png. Validez avec « Commit changes ».
3. Dans Settings → Pages, choisissez Deploy from a branch, la branche main (ou celle contenant les fichiers), puis /(root) et Save. Attendez que GitHub affiche Visit site. Ouvrez ce lien HTTPS, généralement https://VOTRE-IDENTIFIANT.github.io/mahaliana-avicole/
4. Sur Android, ouvrez le lien dans Chrome, puis ⋮ → Ajouter à l’écran d’accueil → Installer. Sur iPhone, dans Safari, choisissez Partager → Sur l’écran d’accueil et activez « Ouvrir comme app web » si proposé.
5. Ouvrez l’icône en ligne avant de saisir des données. Rechargez puis consultez les réglages. Testez ensuite en mode avion, fermez et relancez. L’ouverture directe du ZIP ou du fichier HTML ne permet pas cette installation.

Guides officiels
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=fr
- https://support.apple.com/fr-fr/guide/iphone/iph42ab2f3a7/ios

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
- Caisse permet de saisir chaque achat, aliment, soin, transport, autre charge ou vente. Touchez une ligne pour la corriger. Le CSV contient toutes les opérations manuelles, sans filtres ni salaires calculés.
- Salaires correspond au total mensuel du personnel, initialisé à 200 000 Ar. Choisissez la date de prise d’effet. Pour corriger le montant initial, choisissez la date du premier lot. Ne saisissez pas le même salaire dans les dépenses.
- Chaque jour avec au moins un lot présent, la charge salariale vaut le salaire mensuel divisé par le nombre de jours du mois. Le jour de vente est inclus. Les salaires et dépenses communes sont divisés à parts égales entre les lots présents à cette date, quel que soit leur effectif. Une dépense commune sans lot ce jour reste au bilan global. Les salaires des jours sans lot ne sont pas provisionnés. Une modification rétroactive des dates peut changer la répartition. Le bilan inclut les salaires calculés, même avant paiement.
- Pour estimer le prix minimum, indiquez les unités encore vendables sur tout le cycle et les dépenses futures, salaire futur compris. À chaque dépense réalisée, diminuez le budget prévisionnel correspondant. Après chaque vente, ajustez le volume restant. Les opérations ne modifient pas automatiquement ces prévisions.
- Exemple fictif pour un lot de viande. 300 000 Ar de charges avec salaires + 100 000 Ar de frais futurs − 40 000 Ar de ventes = 360 000 Ar. Pour 18 poulets restants, cela donne 20 000 Ar par poulet. Une majoration de 10 % donne 22 000 Ar. La majoration porte sur le coût restant par unité. Le seuil ne descend pas sous zéro. Un coût omis ou un volume surestimé abaisse le prix calculé.
- Pour la ponte, utilisez les œufs vendables restants, hors casse. Le plateau correspond à 30 œufs. Les prix sont arrondis vers le haut à partir du calcul non arrondi. Le résultat d’un lot vendu repose sur les opérations enregistrées, hors prévisions.

## Agenda

Dans Agenda → Ajouter, choisissez le lot. Exemple de saisie uniquement, sans valeur de protocole vétérinaire. Saisissez Vaccin au 9 janvier, intervalle 2, unité Mois. Le calendrier génère le 9 mars, puis le 9 mai, et continue tant que le lot est actif. Utilisez + 1 an pour étendre la vue. Un départ au 31 utilise le dernier jour des mois plus courts puis reprend le 31 quand il existe. L’intervalle 0 crée une tâche unique.

La suite facultative crée un second rappel après chaque date prévue, avec le délai choisi. Pour une tâche liée à la date réelle d’un soin décalé, créez un rappel ponctuel. Faites valider tout programme sanitaire par un vétérinaire. Cochez chaque tâche réalisée. Une modification de série peut réinitialiser les coches. « Lot vendu » arrête les rappels du lot, conserve ses programmes et permet d’enregistrer une dernière vente. Réactiver le lot reprend son calendrier depuis l’origine.

Les alertes de cette application apparaissent à l’ouverture. Pour les notifications téléphone fermé, exportez le calendrier .ics depuis Agenda. Il contient les tâches non cochées du filtre choisi sur les 12 mois à venir à 8 h locales. Utilisez un calendrier séparé. Avec Google Agenda, transférez le fichier sur ordinateur puis importez-le via Paramètres → Importer et exporter. Activez les notifications du calendrier sur téléphone et vérifiez un premier rappel. Aide officielle https://support.google.com/calendar/answer/37118?hl=fr

L’import est une copie indépendante. Supprimez uniquement le calendrier dédié aux anciens rappels puis réimportez une copie à jour après une vente, une modification et avant la fin des douze mois. Aucun changement n’est transmis automatiquement au calendrier externe.

### Âge et poids

Dans Mes lots, saisissez les semaines complètes et les jours supplémentaires à l’arrivée. Laissez les deux champs vides si l’âge est inconnu. Si vos poulets avaient quatre semaines à leur arrivée il y a 28 jours, l’âge affiché est de huit semaines. Pour un lot déjà présent, utilisez sa date d’arrivée réelle, car le salaire part de cette date. Le calcul d’âge s’arrête le jour de la vente.

Entrez le poids moyen en kilogrammes par sujet. Par exemple 850 g = 0,850 kg. Pour une pesée groupée, divisez le poids net par le nombre de sujets pesés. Pour les pesées ultérieures, ouvrez Mes lots → + Relevé. Le poids à l’arrivée et les relevés sont distincts. La dernière pesée non nulle sert à la conversion du prix par poulet en prix par kg vif. Le poids actuel ne prédit pas le poids futur. Pour un poids de vente prévu ou pour les carcasses, choisissez kg et indiquez directement le total de kilos vendables estimé.

### Journal

Un relevé par jour et par lot. Touchez une ligne du journal pour corriger ou supprimer le relevé. La mortalité réduit l’effectif actuel et plafonne le nombre de poulets restant à vendre à cet effectif. Le volume en kg et la prévision d’œufs sont à réviser manuellement. Les décès antérieurs déjà déduits de l’effectif ne doivent pas être ressaisis. Les cumuls du journal additionnent les valeurs saisies, sans extrapolation. Un zéro ne distingue pas une absence de mesure d’une consommation nulle. Le journal ne génère aucune écriture en caisse.

### Production mixte

Choisissez Œufs et viande, puis saisissez les deux volumes restant à vendre et le pourcentage du montant restant à couvrir par les œufs. Le complément est attribué à la viande. Ce pourcentage est une hypothèse de gestion, sans valeur standard. Après chaque vente, actualisez les volumes et la répartition selon les débouchés restants. Si tous les œufs sont vendus, mettez la part des œufs à 0 %. Si seule la ponte reste à commercialiser, mettez-la à 100 %. Réservez « Lot vendu » à la clôture complète.

Exemple fictif sur 400 000 Ar restant à couvrir. Une part de 60 % affecte 240 000 Ar à 1 200 œufs, soit 200 Ar par œuf ou 6 000 Ar par plateau de 30. Les 160 000 Ar restants correspondent à 8 000 Ar par poulet pour 20 poulets, soit 4 000 Ar par kilo vif à 2 kg par sujet. Les prix par plateau et par kilo sont des conversions, pas des recettes supplémentaires.

Les deux colonnes de prix indiquent le seuil estimé et le tarif avec majoration. Les charges communes sont réparties entre lots avant répartition entre produits. Le seuil dépend des volumes, dépenses et prévisions saisis. Ce n’est pas une recommandation de prix de marché.

### Références de gestion

- University of Kentucky, Production Records, chapitre 16, https://afs.mgcafe.uky.edu/poultry/chapter-16-production-records
- Penn State Extension, Enterprise Budgeting for Small Poultry Flocks, https://extension.psu.edu/enterprise-budgeting-for-small-poultry-flocks


# AeroPlan

**[Ouvrir mon planning hebdomadaire →](https://alexenvol.github.io/AeroPlan/)**

Outil personnel et indépendant pour préparer les PSY1 Cadets Air France. Pas d’affiliation avec Air France ou Pilotest. Aucun identifiant à saisir dans AeroPlan.

## Première séance

1. Dans **Réglages**, choisis tes jours, le nombre de blocs, leur durée indicative et ta cible personnelle. Par défaut : 3 × 15 min du lundi au samedi, classe 7. Ce n’est pas un seuil officiel.
2. Choisis une journée, ouvre le test dans Pilotest, puis coche le bloc terminé dans AeroPlan. Les coches indiquent le travail réalisé ; elles ne créent pas de note.
3. Utilise **+ Résultat** ou importe ton historique. Une saisie manuelle peut être retirée dans **Résultats** en cliquant sur le nom du test.

## Actualiser l’historique

Depuis [Tous mes résultats](https://www.pilotest.com/fr/results), télécharge l’export CSV complet en bas de page. Dans AeroPlan, choisis **Importer**, vérifie les colonnes, les valeurs et les tests reconnus puis valide. Ne publie jamais ton CSV dans ce dépôt.

- Format : virgule, point-virgule, tabulation ou barre verticale. Exemple fictif : `Test;Classe;Date;Résultat` puis `Calcul mental 1;5;2026-12-28;73%`. Jusqu’à 5 Mo et 50 000 lignes. Les tests hors de la [sélection PSY1](https://www.pilotest.com/fr/selections/preparez-les-tests-psychotechniques-et-psychomoteurs-des-selections-pilotes-cadets-air-france) ne sont pas planifiés.
- L’import **remplace** le lot CSV précédent ; les saisies manuelles sont conservées. Pour éviter un doublon, supprime la saisie manuelle si elle figure aussi dans le fichier. Les résultats sans date sont traités après les résultats datés, dans l’ordre du fichier.
- Le planning est recalculé à chaque mise à jour. Pour chaque exercice, la moyenne des cinq dernières classes disponibles (ou moins si nécessaire) est comparée à ta cible. Un écart plus grand augmente la fréquence. Un test non classé garde une place pour établir un premier niveau. Les pourcentages ne sont pas convertis en classes.
- Les cases cochées sont conservées ; les blocs non cochés, y compris ceux des semaines précédentes, sont recalculés. Ce planning est une aide à la répartition du travail, pas une simulation de la sélection.

## Données et fonctionnement

Aucun appel automatique à Pilotest. L’import est manuel en attendant un accès API autorisé. Les résultats restent dans le stockage local du navigateur, sans synchronisation entre appareils. Utilise un profil privé à toi sur un appareil de confiance. La suppression des données du site efface aussi tes saisies. Conserve une copie de ton export.

Site statique sans dépendance. Pour un essai local, exécuter `python3 -m http.server 8000 --bind 127.0.0.1` dans le projet puis ouvrir http://127.0.0.1:8000. Tests de calcul et d’import : `node check.cjs`. Publication GitHub Pages depuis la racine de main.

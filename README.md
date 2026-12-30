# AeroPlan

**[Ouvrir mon planning hebdomadaire →](https://alexenvol.github.io/AeroPlan/)**

Planificateur adaptatif d'entraînement pour les sélections Cadets Air France. Les programmes PSY0 et PSY1 alternent automatiquement une semaine sur deux. Outil indépendant, sans affiliation avec Air France ou Pilotest.

## Alternance

- La semaine du 28 décembre 2026 est la semaine de référence PSY1 : ton planning PSY1 existant est conservé.
- Semaine du 4 janvier 2027 : PSY0.
- Semaine du 11 janvier 2027 : PSY1, puis alternance chaque lundi.
- Naviguer vers une autre semaine affiche le programme correspondant à cette semaine.

Le catalogue PSY0 reprend les exercices listés par Pilotest pour la présélection Cadets : dominos, grilles de calculs, pair ou impair, Airways, formes et couleurs, Memory 2 Back couleurs, psychomoteur PSY0, billes, cubes 2D/3D, formes glissées II, objets 3D, boîtes à mots, culture aéronautique et anglais VTest. Le programme peut évoluer selon les sessions. [Programme PSY0 Pilotest](https://www.pilotest.com/fr/selections/preparez-la-preselection-pilotes-cadets-air-france).

## Utilisation

- Réglages indépendants par programme : jours, nombre d'exercices quotidiens, durée indicative et classe cible.
- Les résultats manuels, les imports CSV et les séances cochées sont séparés entre PSY0 et PSY1.
- Les résultats alimentent le classement adaptatif à partir des cinq dernières classes disponibles par exercice.
- Import CSV manuel, local au navigateur. L'import du programme affiché ne remplace jamais celui de l'autre programme.
- Les liens d'exercices ouvrent directement Pilotest. L'anglais VTest est une épreuve distincte ; son lien Pilotest fournit la présentation de l'épreuve.

## Migration et données

Au premier lancement, AeroPlan copie les données de l'ancienne clé locale `aeroplan:psy1:v1` dans le nouvel espace PSY1/PSY0 sans supprimer l'ancienne clé. Les résultats et cases cochées PSY1 sont ainsi conservés. Les données restent dans le stockage local du navigateur et ne sont pas synchronisées entre appareils. Ne partage pas tes exports CSV.

## Développement

Site statique sans dépendance. Lancer localement avec `python3 -m http.server 8000 --bind 127.0.0.1`, puis ouvrir http://127.0.0.1:8000. Tests : `node check.cjs`. Publication GitHub Pages depuis la racine de `main`.

# Tout doit disparaître

**[Jouer en ligne](https://www.jasonwillems.com/everything-must-go/)** · [English](README.md) · [Plan des Galeries et commandes](docs/playing.fr.md) · [Notes techniques (en anglais)](docs/development.md)

**Chaque appli que tu installes ferme une boutique.** C’est vendredi soir, il neige sur Montréal et les seize boutiques du centre commercial tiennent dans ton téléphone. Laquelle ferais-tu revenir?

![Les enseignes des Galeries du Pin se transforment en applis.](docs/images/galeries.jpg)

J’ai habité au-dessus d’un centre commercial. Des années plus tard, j’ai réalisé que je pouvais en mettre une bonne partie dans ma poche.

Au Cinéma Étoile, Félix attend avec deux billets. Choisis ta place et regarde le début de *L’Express des neiges*. Sors de la salle et installe Netflix. Le film reprend exactement là où tu l’avais laissé. Félix a disparu.

| Au Cinéma Étoile | Sur ton téléphone |
| --- | --- |
| ![Félix et son maïs soufflé devant l’écran du cinéma](docs/images/cinema.jpg) | ![Le même film dans Netflix devant le cinéma fermé](docs/images/telephone.jpg) |

## Deux façons de visiter les Galeries

- **Voir le centre se vider** — À l’entrée, choisis **Tout fermer** pour regarder les enseignes glisser une à une dans ton téléphone. Une fois l’allée dans le noir, choisis une boutique à faire revenir, ou appuie sur **Tout rouvrir** pour voir les Galeries reprendre vie.
- **Prendre ton temps** — Choisis **Explorer** ou clique sur un nom dans le répertoire pour flâner d’une devanture à l’autre. Clique sur la vitrine pour entrer, ou sur l’enseigne pour installer l’appli correspondante et baisser la grille. Tu peux désinstaller une appli en tout temps pour faire revenir la boutique et ses habitués. Jette un œil aux petits mots laissés de chaque côté de l’allée — la librairie et le bureau de poste forment une bonne paire pour commencer.

Pour vivre un autre vendredi soir, ouvre **☰ → Vendredi soir, 1998**. Tu as 15 $, un film à louer pour Jo et un autobus à ne pas manquer (ce mode histoire se joue au clavier et à la souris, avec sa propre sauvegarde).

Utilise **WASD** pour marcher, maintiens **Maj** pour courir et clique sur **ⓘ** pour découvrir l’origine du jeu. Tu peux passer du français à l’anglais à tout moment avec **FR / EN** ou la touche **L** : les enseignes, les produits et le répertoire changent sur-le-champ, tandis que les photos que tu as déjà prises restent telles quelles. Ta progression s’enregistre automatiquement dans ton navigateur; utilise **Tout rouvrir** pour faire revenir tout le monde ou **☰ → Nouvelle partie** pour recommencer le mode en cours à zéro.

## Jouer sur ton ordinateur

Il te faut Node.js 22.14 ou une version plus récente, npm et un navigateur compatible avec WebGL2. Depuis la racine du projet :

```sh
npm ci
npm start
```

Ouvre ensuite [localhost:4173](http://localhost:4173/) et choisis **FR**. Si tu veux emporter le jeu hors ligne, lance `npm run offline`, puis ouvre `dist/Everything-Must-Go.html` dans Chrome — tout le jeu, y compris les images et les sons, tient dans ce seul fichier.

## À propos

Fait avec TypeScript, Three.js et Web Audio, avec l’aide de Codex et d’Astra. Les Galeries, leurs habitués et le court métrage sont fictifs, et toutes les applis sont simulées localement : aucun compte, accès à la caméra ni paiement n’est demandé.

La visite se fait au clavier, à la souris ou sur écran tactile, avec des réglages pour les sous-titres, la réduction des animations, le son et la qualité visuelle dans **☰**. La version hébergée sur jasonwillems.com utilise Google Analytics pour compter les visites; les versions locales et hors ligne n’incluent pas cette balise, et le jeu fonctionne très bien si tu bloques le suivi.

[Notes techniques (en anglais)](docs/development.md) · [Licence de Three.js](public/THREE-LICENSE.txt)

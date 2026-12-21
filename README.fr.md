# Tout doit disparaître

**[Jouer en ligne](https://www.jasonwillems.com/everything-must-go/)** · [English](README.md) · [Plan des Galeries et commandes](docs/playing.md) · [Notes techniques en anglais](docs/development.md)

**Chaque appli que tu installes ferme une boutique.** C’est vendredi soir, il neige sur Montréal et les seize boutiques du centre commercial tiennent dans ton téléphone. Laquelle ferais-tu revenir?

![Les enseignes des Galeries du Pin se transforment en applis.](docs/images/galeries.jpg)

J’ai habité au-dessus d’un centre commercial. Des années plus tard, j’ai réalisé que je pouvais en mettre une bonne partie dans ma poche.

Au Cinéma Étoile, Félix attend avec deux billets. Choisis ta place et regarde le début de *L’Express des neiges*. Sors de la salle et installe Netflix. Le film reprend là où tu l’avais laissé. Félix a disparu.

| Au Cinéma Étoile | Sur ton téléphone |
| --- | --- |
| ![Félix et son maïs soufflé devant l’écran du cinéma](docs/images/cinema.jpg) | ![Le même film dans Netflix devant le cinéma fermé](docs/images/telephone.jpg) |

## Jouer sur ton ordinateur

Il te faut Node.js 22.14 ou une version plus récente, npm et un navigateur compatible avec WebGL2. À la racine du projet, lance ces deux commandes.

```sh
npm ci
npm start
```

Ouvre [localhost:4173](http://localhost:4173/) et choisis **FR**. Pour emporter le jeu, lance `npm run offline`, puis ouvre `dist/Everything-Must-Go.html` dans Chrome. Le fichier contient aussi les images et les sons.

## Deux façons de visiter les Galeries

- **Pour voir le centre se vider** — À l’entrée, choisis **Tout fermer** et suis les enseignes jusque dans ton téléphone. Choisis un visage ou appuie sur **Tout rouvrir** pour voir les Galeries reprendre vie.
- **Pour prendre ton temps** — Choisis **Explorer** ou clique sur un nom dans le répertoire. Devant la boutique, clique sur la vitrine pour entrer ou sur l’enseigne pour installer l’appli. Désinstalle-la pour retrouver la boutique et les gens qui la fréquentent. Lis les petits mots de la librairie et du bureau de poste, juste en face.

Dans **☰ → Vendredi soir, 1998**, tu as 15 $, un film à louer pour Jo et un autobus à prendre. Cette histoire se joue au clavier et à la souris. Elle a sa propre sauvegarde.

**Ta progression reste dans ce navigateur.** Quand tu actualises la page, tu retrouves les boutiques que tu as fermées et les choix que tu as faits. **Tout rouvrir** fait revenir tout le monde. Pour recommencer le mode en cours à zéro, choisis **☰ → Nouvelle partie**.

Utilise **WASD** pour marcher et maintiens **Maj** pour courir. Le bouton **ⓘ** raconte l’origine du jeu. Passe du français à l’anglais avec **FR / EN** ou la touche **L**. Les enseignes, les produits et les petits mots changent de langue. Tes photos restent telles que tu les as prises.

## À propos

Le jeu utilise TypeScript, Three.js et Web Audio. Codex et Astra ont participé à sa création. Le centre commercial, ses habitués et le film sont fictifs. Les applis sont simulées et ta progression reste dans ton navigateur. Tu n’as besoin ni de compte, ni de caméra, ni de carte de crédit.

La version hébergée sur jasonwillems.com utilise Google Analytics pour mesurer les visites. Les versions locales et hors ligne n’incluent pas cette balise. Le jeu fonctionne même si tu bloques Google Analytics.

La visite se fait à la souris, au clavier ou sur écran tactile. Les essais ont été effectués dans Chrome sur ordinateur, y compris en émulation mobile. Le menu **☰** permet de régler les sous-titres, les mouvements, le son et la qualité de l’image.

[Licence de Three.js](public/THREE-LICENSE.txt)

import { nightShop, nightAction, showPicks } from "./night";
import { market, marketAction } from "./market";
import { nord, nordAction } from "./nord";
import { appName, say, shopName } from "./language";
import { shops, type State } from "./data";
import { effect } from "./audio";

function readingRoom() {
  const books = [
    {
      title: say("The Last Escalator", "Le dernier escalier roulant"),
      author: "L. Nguyen",
      pages: [
        say(
          "The escalator in the west wing ran for eleven minutes after the caretaker turned the key. Everyone knew to keep a foot on the brass strip when the lights went out.",
          "Dans l’aile ouest, l’escalier roulant continuait de monter onze minutes après que le concierge avait tourné la clé. Tout le monde savait qu’il fallait garder un pied sur la bande de laiton quand les lumières s’éteignaient."
        ),
        say(
          "In the dark, the steps kept rising. On a good night you could get as high as the skating rink, two floors above the roof. On a bad night you’d see your parents there, years before you were born.",
          "Dans le noir, les marches montaient encore. Les bons soirs, on arrivait jusqu’à la patinoire, deux étages au-dessus du toit. Les mauvais soirs, on y croisait ses parents, des années avant sa naissance."
        ),
        say(
          "Once I got off. My mother was lacing a skate. She looked up and moved her coat so I could sit beside her. We had the same red mittens.",
          "Une fois, j’ai quitté l’escalier. Ma mère laçait un patin. Elle a levé les yeux et a poussé son manteau pour me faire une place. On avait les mêmes mitaines rouges."
        ),
      ],
      note: say(
        "In the margin, a tiny pair of skates in blue ballpoint.",
        "Dans la marge, deux minuscules patins au stylo bleu."
      ),
    },
    {
      title: say("Under the City", "Sous la ville"),
      author: "Marc Bell",
      pages: [
        say(
          "My grandfather drew Montréal from memory on the back of a shopping bag. There were no streets. He began with the warm passage behind the post office.",
          "Mon grand-père a dessiné Montréal de mémoire au dos d’un sac d’épicerie. Il n’y avait aucune rue. Il a commencé par le passage bien chaud derrière le bureau de poste."
        ),
        say(
          "From there a little line went past the bakery vents, down a long staircase and through a department store. At a square marked PIANO, he’d drawn a bench.",
          "De là, un trait fin longeait les bouches d’air de la boulangerie, descendait un long escalier et traversait un grand magasin. À côté d’un carré marqué PIANO, il avait dessiné un banc."
        ),
        say(
          "I tried the route in February. The piano was gone. Two old men on the bench were humming the same tune.",
          "En février, j’ai suivi son trajet. Le piano avait disparu. Sur le banc, deux vieux messieurs fredonnaient le même air."
        ),
      ],
      note: say(
        "Someone left a folded map between these pages.",
        "Quelqu’un a oublié un plan plié entre ces pages."
      ),
    },
    {
      title: say("Table for Two", "Une table pour deux"),
      author: "É. Savard",
      pages: [
        say(
          "Every Friday at six, Rita set a second place for a man who ate alone. The first time I cleared the unused fork, she put it back.",
          "Tous les vendredis à six heures, Rita mettait deux couverts pour un homme qui mangeait seul. La première fois que j’ai enlevé la fourchette de trop, elle l’a remise."
        ),
        say(
          "One night the man was late. A woman came in from the bus stop and sat down at his table. She took off her gloves and turned the second cup over.",
          "Un soir, l’homme était en retard. Une femme est entrée, venant de l’arrêt d’autobus, et s’est assise à sa table. Elle a retiré ses gants et retourné la deuxième tasse."
        ),
        say(
          "‘How did you know he’d come?’ I asked her. She smiled. ‘I’ve been doing the lunch shift on his route for twenty years.’",
          "« Comment saviez-vous qu’il viendrait ? » Elle a souri. « Ça fait vingt ans que je le remplace sur son circuit à l’heure du dîner. »"
        ),
      ],
      note: say(
        "A ring the size of a coffee cup stains the last page.",
        "Une auréole de la taille d’une tasse de café tache la dernière page."
      ),
    },
  ];
  const letters = [
    [
      say("The first snow", "La première neige"),
      say(
        "The first snow stuck. Meet me by the 55? I saved you the seat over the heater.",
        "La première neige a tenu. On se rejoint à l’arrêt de la 55 ? Je t’ai gardé la place au-dessus du chauffage."
      ),
      say(
        "I’m on the other side of the glass. Look up.",
        "Je suis de l’autre côté de la vitre. Lève les yeux."
      ),
    ],
    [
      say("The arcade", "L’arcade"),
      say(
        "I finally stopped the bus on the yellow line. The machine ate my quarter anyway.",
        "J’ai enfin arrêté l’autobus sur la ligne jaune. La machine a quand même avalé mon vingt-cinq sous."
      ),
      say(
        "I still have the little paper ticket from your first try.",
        "J’ai encore le petit billet en papier de ta première partie."
      ),
    ],
    [
      say("The movie", "Le film"),
      say(
        "They have the submarine one back in stock. I’m standing here trying to behave.",
        "Le film de sous-marin est de retour. Je suis devant et j’essaie de résister."
      ),
      say(
        "Get it. I want to see if she ever learns that song.",
        "Prends-le. Je veux savoir si elle finit par apprendre la chanson."
      ),
    ],
  ];
  const meals = [
    [
      say("Two slices", "Deux pointes"),
      say(
        "Pepperoni, hot peppers, two paper plates",
        "Pepperoni, piments forts, deux assiettes en carton"
      ),
      say(
        "Rita slips the crisp corner onto your plate.",
        "Rita glisse le coin croustillant dans ton assiette."
      ),
      say(
        "I took the corner. You can have the bigger slice.",
        "J’ai pris le coin. Je te laisse la plus grosse pointe."
      ),
    ],
    [
      "Poutine",
      say(
        "Fresh curds, brown gravy, two little forks",
        "Fromage en grains frais, sauce brune, deux petites fourchettes"
      ),
      say(
        "Rita waits until you sit down to pour the gravy.",
        "Rita attend que tu t’assoies pour verser la sauce."
      ),
      say(
        "Still squeaky. I saved you half.",
        "Le fromage fait encore « squick squick ». Je t’en ai gardé la moitié."
      ),
    ],
    [
      say("Soup of the day", "Soupe du jour"),
      say(
        "Split pea, rye toast, a pat of butter",
        "Soupe aux pois, pain de seigle grillé, une noix de beurre"
      ),
      say(
        "Rita warms the bowl first. The spoon stands up.",
        "Rita réchauffe le bol avant de servir. La cuillère tient debout."
      ),
      say(
        "The lid stayed on this time. Bring spoons.",
        "Cette fois, le couvercle a tenu. Apporte des cuillères."
      ),
    ],
  ];
  return { books, letters, meals };
}
function destinations() {
  const trips = [
    [
      "Québec",
      say("07:15", "07 h 15"),
      "Gare du Palais",
      say(
        "Sit on the right for the falls.",
        "Assieds-toi à droite pour voir les chutes."
      ),
    ],
    [
      "Gaspé",
      say("20:40", "20 h 40"),
      "Percé",
      say(
        "Wake up early. The water comes right up to the tracks.",
        "Lève-toi tôt. L’eau monte jusqu’aux rails."
      ),
    ],
    [
      "New York",
      say("09:10", "09 h 10"),
      "Penn Station",
      say(
        "Take the left side for the lake, then switch for the river.",
        "Installe-toi à gauche pour voir le lac, puis change de côté pour la rivière."
      ),
    ],
  ];
  return trips;
}
const ui = document.querySelector("aside")!;
const button = (id: string, title: string, disabled = false) =>
  '<button data-id="' +
  id +
  '" ' +
  (disabled ? "disabled" : "") +
  ">" +
  title +
  "</button>";
const choices = (list: string[], current: number) =>
  '<div class="choices">' +
  list
    .map((n, i) => button("choice" + i, (i === current ? "✓ " : "") + n))
    .join("") +
  "</div>";
export const removeButton = (id: number) =>
  '<button class="remove" data-id="remove' +
  id +
  '">' +
  say("Uninstall ", "Désinstaller ") +
  appName(id) +
  say(" · Reopen shop", " · Rouvrir la boutique") +
  "</button>";

export function travel(s: State, app: boolean) {
  const trips = destinations();
  const ticket = trips[s.destination];
  return (
    '<details class="trips" ' +
    (ticket ? "open" : "") +
    "><summary>" +
    (app
      ? say("Route planner", "Planifier un trajet")
      : say("Choose a rail ticket", "Choisir un billet de train")) +
    "</summary>" +
    trips.map(([city], i) => button("trip" + i, city)).join("") +
    (ticket
      ? '<div class="stub">MONTRÉAL &nbsp; → &nbsp; ' +
        ticket[0] +
        "<br>" +
        ticket[1] +
        "　 /　 " +
        ticket[2] +
        "<small>" +
        (app
          ? say(
              "Saved to Maps · Montréal Central",
              "Trajet enregistré dans Plans · Gare Centrale"
            )
          : "“" + ticket[3] + "” — Atlas") +
        "</small></div>"
      : "") +
    "</details>"
  );
}

function issue(s: State) {
  const n = shops.length - s.apps.length;
  if (s.edition === 0)
    return [
      n === shops.length
        ? say(
            "Every light on at Les Galeries",
            "Les Galeries brillent de mille feux"
          )
        : n === 0
          ? say(
              "The lights go out at Les Galeries",
              "Les Galeries éteignent leurs lumières"
            )
          : say(
              n +
                " shop" +
                (n === 1 ? "" : "s") +
                " still open at Les Galeries",
              n === 1
                ? "Une seule boutique encore ouverte aux Galeries"
                : n + " boutiques encore ouvertes aux Galeries"
            ),
      s.apps.includes(9)
        ? say(
            "For the first time in years there’s no queue at Rita’s. A line of bicycles waits outside the bus shelter instead.",
            "Pour la première fois depuis des années, personne ne fait la file chez Rita. Dehors, les vélos s’alignent devant l’abribus."
          )
        : say(
            "At the lunch counter, Rita still knows the regulars by the way they take their coffee.",
            "Au comptoir, Rita reconnaît encore les habitués à leur façon de prendre le café."
          ),
      s.apps.includes(7)
        ? say(
            "The last mail bag left this evening. A single stamp was found stuck to the counter.",
            "Le dernier sac de courrier est parti ce soir. On a retrouvé un seul timbre collé au comptoir."
          )
        : say(
            "Letters posted before seven at the end of the hall will make tonight’s train.",
            "Les lettres postées avant sept heures au bout du couloir prendront le train de ce soir."
          ),
    ];
  if (s.edition === 1)
    return [
      s.apps.includes(4)
        ? say("The headphones come down", "On décroche les casques")
        : say("One more listening party", "Une dernière soirée d’écoute"),
      s.apps.includes(4)
        ? say(
            "Lise took the shop’s last pair of headphones home. Her Friday playlist is still making its way around town.",
            "Lise a emporté le dernier casque de la boutique. Sa liste d’écoute du vendredi circule toujours en ville."
          )
        : say(
            "Lise is putting three records on at Side B Records tonight. Ask her which one was recorded in a taxi.",
            "Ce soir, Lise fait tourner trois disques chez Face B. Demande-lui lequel a été enregistré dans un taxi."
          ),
      s.apps.includes(5)
        ? say(
            "All eight titles from the video shop are now available at home, including an overdue submarine thriller.",
            "Les huit films du club vidéo sont désormais accessibles à la maison, même le suspense sous-marin qu’on attendait depuis des semaines."
          )
        : say(
            "Correction. Last week’s legal thriller is a romantic comedy. We regret the error.",
            "Rectificatif. Le polar judiciaire de la semaine dernière est une comédie romantique. Nous regrettons cette erreur."
          ),
    ];
  return [
    say("The 55 running late", "La 55 en retard"),
    say(
      "Snow has slowed buses on the hill. The warmest seat at the stop is the one nearest the glass doors.",
      "La neige ralentit les autobus dans la côte. À l’arrêt, la place la plus chaude se trouve près des portes vitrées."
    ),
    s.best >= 0
      ? say(
          "The best stop at the arcade today was just ",
          "À l’arcade, le meilleur arrêt du jour s’est joué à "
        ) +
        s.best +
        say(
          " cm from the line. The driver of the 55 has declined a rematch.",
          " cm de la ligne. Le chauffeur de la 55 a refusé la revanche."
        )
      : say(
          "Arcade regulars have been practising their braking on a new cabinet called Black Ice.",
          "Les habitués de l’arcade s’exercent à freiner sur la nouvelle borne de jeu Verglas."
        ),
  ];
}

export function browse(s: State, i: number, digital: boolean) {
  const { books, letters, meals } = readingRoom();
  const headlines = [
    say("Local", "Quartier"),
    "Arts",
    say("Transit", "Transport"),
  ];
  const shop = shops[i];
  let body = "";
  if (i === 14 || i === 15) body = nightShop(s, i, digital, button);
  else if (i === 12 || i === 13) body = market(s, i, digital, button);
  else if (i === 10 || i === 11) body = nord(s, i, digital, button);
  else if (i === 6) {
    const book = books[s.book];
    body =
      choices(
        books.map((b) => b.title),
        s.book
      ) +
      '<div class="leaf"><em>' +
      book.author +
      "</em><h2>" +
      book.title +
      "</h2><p>" +
      book.pages[s.page] +
      "</p>" +
      (!digital && s.page === 2 ? "<i>" + book.note + "</i>" : "") +
      "<small>— " +
      (s.page + 1) +
      " / 3 —</small></div>" +
      button("prevPage", "←", s.page === 0) +
      button("nextPage", say("Next page →", "Page suivante →"), s.page === 2) +
      "<small>" +
      (digital
        ? say("Synced to your bookmark", "Signet synchronisé")
        : say("Your bookmark stays here", "Ton signet reste ici")) +
      "</small>";
  } else if (i === 7) {
    const sent = s.letter === s.sent;
    body =
      choices(
        letters.map((l) => l[0]),
        s.letter
      ) +
      '<div class="postcard">' +
      (digital
        ? say("<b>To　 Jo</b>", "<b>À　 Jo</b>")
        : '<span class="stamp">QC<br>45¢</span><em>Montréal &nbsp; ❄</em>') +
      "<p>" +
      letters[s.letter][1] +
      "</p>" +
      (sent
        ? "<strong>" +
          (digital
            ? say("Sent", "Envoyé")
            : say("MAILED · DEC 18", "POSTÉ · 18 DÉC")) +
          "</strong>"
        : "") +
      "</div>" +
      (sent
        ? "<blockquote><small>Jo　 ·　 " +
          (digital
            ? say("Inbox", "Boîte de réception")
            : say("Return postcard", "Carte en réponse")) +
          "</small>" +
          letters[s.sent][2] +
          "</blockquote>"
        : button(
            "send",
            digital
              ? say("Send email", "Envoyer le courriel")
              : say("Stamp & mail to Jo", "Timbrer et poster à Jo")
          ));
  } else if (i === 8) {
    const [title, a, b] = issue(s);
    body =
      choices(headlines, s.edition) +
      '<div class="issue"><em>' +
      say("Evening News", "Le Soir") +
      "</em><hr>MONTRÉAL　 /　 " +
      say("DEC 18", "18 DÉC") +
      " " +
      (s.adult ? "2026" : "1998") +
      "<h2>" +
      title +
      "</h2><p>" +
      a +
      " " +
      b +
      "</p></div>" +
      button(
        "turnPage",
        digital
          ? say("Next story →", "Article suivant →")
          : say("Turn the page →", "Tourner la page →")
      );
  } else {
    const [name, ingredients, here, there] = meals[s.dish];
    const ordered = (digital ? s.delivery : s.order) === s.dish;
    const remembered = (digital ? s.order : s.delivery) === s.dish;
    body =
      choices(
        meals.map((m) => m[0]),
        s.dish
      ) +
      '<div class="special"><small>' +
      shopName(9) +
      " · " +
      (digital
        ? say("To Jo’s door", "Chez Jo")
        : say("Since 1964", "Depuis 1964")) +
      '</small><div class="dish d' +
      s.dish +
      '"><i></i></div><h2>' +
      name +
      "</h2>" +
      ingredients +
      "</div>" +
      (ordered
        ? "<blockquote>" +
          (digital
            ? say("Delivered · Jo<br>“", "Livré · Jo<br>« ") +
              there +
              say("”", " »")
            : here) +
          "</blockquote>"
        : button(
            "order",
            digital
              ? say("Deliver to Jo", "Livrer chez Jo")
              : say("Eat here", "Manger sur place")
          )) +
      (ordered
        ? button("againMeal", say("Order another", "Commander à nouveau"))
        : remembered
          ? "<small>" +
            (digital
              ? say(
                  "Your usual at the counter.",
                  "Ta commande habituelle au comptoir."
                )
              : say(
                  "“The same as Jo? I remember.” — Rita",
                  "« Comme Jo ? Je m’en souviens. » — Rita"
                )) +
            "</small>"
          : "");
  }
  ui.className = (digital ? "phone " : "") + "neighbour n" + i;
  ui.innerHTML =
    "<strong>" +
    shop.mark +
    "　" +
    (digital ? appName(i) : shopName(i)) +
    "</strong>" +
    body +
    '<div class="actions">' +
    (digital ? button("home", say("Home", "Accueil")) : "") +
    button("close", say("Close", "Fermer")) +
    "</div>" +
    (digital ? removeButton(i) : "");
  if (i >= 14) showPicks(s, i);
}
export function browseAction(s: State, i: number, action: string) {
  if (i === 14 || i === 15) {
    nightAction(s, i, action);
    return browse(s, i, s.apps.includes(i));
  }
  if (i === 12 || i === 13) {
    marketAction(s, i, action);
    browse(s, i, s.apps.includes(i));
    if (i === 12) ui.classList.add("playing");
    return;
  }
  if (i === 10 || i === 11) {
    nordAction(s, action);
    return browse(s, i, s.apps.includes(i));
  }
  if (action.startsWith("choice")) {
    const n = +action.slice(-1);
    if (i === 6 && s.book !== n) {
      s.book = n;
      s.page = 0;
    }
    if (i === 7) s.letter = n;
    if (i === 8) s.edition = n;
    if (i === 9) s.dish = n;
  }
  if (action === "send") s.sent = s.letter;
  const orderKey = s.apps.includes(9) ? "delivery" : "order";
  if (action === "order") s[orderKey] = s.dish;
  if (action === "againMeal") s[orderKey] = -1;
  if (action === "nextPage") s.page = Math.min(2, s.page + 1);
  if (action === "prevPage") s.page = Math.max(0, s.page - 1);
  if (action === "turnPage") s.edition = (s.edition + 1) % 3;
  effect(
    s.apps.includes(i)
      ? "chime"
      : action === "send"
        ? "stamp"
        : action === "order"
          ? "bell"
          : "fold",
    i
  );
  browse(s, i, s.apps.includes(i));
}

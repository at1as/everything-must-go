import { shops, type State } from "./data";
import { effect } from "./audio";

const books = [
  {
    title: "The Last Escalator",
    author: "L. Nguyen",
    pages: [
      "The escalator in the west wing ran for eleven minutes after the caretaker turned the key. Everyone knew to keep a foot on the brass strip when the lights went out.",
      "In the dark, the steps kept rising. On a good night you could get as high as the skating rink, two floors above the roof. On a bad night you’d see your parents there, years before you were born.",
      "Once I got off. My mother was lacing a skate. She looked up and moved her coat so I could sit beside her. We had the same red mittens.",
    ],
    note: "In the margin, a tiny pair of skates in blue ballpoint.",
  },
  {
    title: "Under the City",
    author: "Marc Bell",
    pages: [
      "My grandfather drew Montréal from memory on the back of a shopping bag. There were no streets. He began with the warm passage behind the post office.",
      "From there a little line went past the bakery vents, down a long staircase and through a department store. At a square marked PIANO, he’d drawn a bench.",
      "I tried the route in February. The piano was gone. Two old men on the bench were humming the same tune.",
    ],
    note: "Someone left a folded map between these pages.",
  },
  {
    title: "Table for Two",
    author: "É. Savard",
    pages: [
      "Every Friday at six, Rita set a second place for a man who ate alone. The first time I cleared the unused fork, she put it back.",
      "One night the man was late. A woman came in from the bus stop and sat down at his table. She took off her gloves and turned the second cup over.",
      "‘How did you know he’d come?’ I asked her. She smiled. ‘I’ve been doing the lunch shift on his route for twenty years.’",
    ],
    note: "A ring the size of a coffee cup stains the last page.",
  },
];
const letters = [
  [
    "The first snow",
    "The first snow stuck. Meet me by the 55? I saved you the seat over the heater.",
    "I’m on the other side of the glass. Look up.",
  ],
  [
    "The arcade",
    "I finally stopped the bus on the yellow line. The machine ate my quarter anyway.",
    "I still have the little paper ticket from your first try.",
  ],
  [
    "The movie",
    "They have the submarine one back in stock. I’m standing here trying to behave.",
    "Get it. I want to see if she ever learns that song.",
  ],
];
const meals = [
  [
    "Two slices",
    "Pepperoni, hot peppers, two paper plates",
    "Rita slips the crisp corner onto your plate.",
    "I took the corner. You can have the bigger slice.",
  ],
  [
    "Poutine",
    "Fresh curds, brown gravy, two little forks",
    "Rita waits until you sit down to pour the gravy.",
    "Still squeaky. I saved you half.",
  ],
  [
    "Soupe du jour",
    "Split pea, rye toast, a pat of butter",
    "Rita warms the bowl first. The spoon stands up.",
    "The lid stayed on this time. Bring spoons.",
  ],
];
export const trips = [
  ["Québec", "07 h 15", "Gare du Palais", "Sit on the right for the falls."],
  [
    "Gaspé",
    "20 h 40",
    "Percé",
    "Wake up early. The water comes right up to the tracks.",
  ],
  [
    "New York",
    "09 h 10",
    "Penn Station",
    "Take the left side for the lake, then switch for the river.",
  ],
];
const headlines = ["Local", "Arts", "Transit"];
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
  '">Uninstall ' +
  shops[id].app +
  " · Reopen shop</button>";

export function travel(s: State, app: boolean) {
  const ticket = trips[s.destination];
  return (
    '<details class="trips" ' +
    (ticket ? "open" : "") +
    "><summary>" +
    (app ? "Route planner" : "Choose a rail ticket") +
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
          ? "Saved to Maps · Montréal Central"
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
      n === 10
        ? "Every light on at Les Galeries"
        : n === 0
          ? "The lights go out at Les Galeries"
          : n + " shop" + (n === 1 ? "" : "s") + " still open at Les Galeries",
      s.apps.includes(9)
        ? "For the first time in years there’s no queue at Rita’s. A line of bicycles waits outside the bus shelter instead."
        : "At the lunch counter, Rita still knows the regulars by the way they take their coffee.",
      s.apps.includes(7)
        ? "The last mail bag left this evening. A single stamp was found stuck to the counter."
        : "Letters posted before seven at the end of the hall will make tonight’s train.",
    ];
  if (s.edition === 1)
    return [
      s.apps.includes(4)
        ? "The headphones come down"
        : "One more listening party",
      s.apps.includes(4)
        ? "Lise took the shop’s last pair of headphones home. Her Friday playlist is still making its way around town."
        : "Lise is putting three records on at Face B tonight. Ask her which one was recorded in a taxi.",
      s.apps.includes(5)
        ? "All eight titles from the video shop are now available at home, including an overdue submarine thriller."
        : "Correction. Last week’s legal thriller is a romantic comedy. We regret the error.",
    ];
  return [
    "The 55 running late",
    "Snow has slowed buses on the hill. The warmest seat at the stop is the one nearest the glass doors.",
    s.best >= 0
      ? "The best stop at the arcade today was just " +
        s.best +
        " cm from the line. The driver of the 55 has declined a rematch."
      : "Arcade regulars have been practising their braking on a new cabinet called Verglas.",
  ];
}

export function browse(s: State, i: number, digital: boolean) {
  const shop = shops[i];
  let body = "";
  if (i === 6) {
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
      button("nextPage", "Next page →", s.page === 2) +
      "<small>" +
      (digital ? "Synced to your bookmark" : "Your bookmark stays here") +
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
        ? "<b>To　 Jo</b>"
        : '<span class="stamp">QC<br>45¢</span><em>Montréal &nbsp; ❄</em>') +
      "<p>" +
      letters[s.letter][1] +
      "</p>" +
      (sent
        ? "<strong>" + (digital ? "Sent" : "POSTÉ · 18 XII") + "</strong>"
        : "") +
      "</div>" +
      (sent
        ? "<blockquote><small>Jo　 ·　 " +
          (digital ? "Inbox" : "Return postcard") +
          "</small>" +
          letters[s.sent][2] +
          "</blockquote>"
        : button("send", digital ? "Send email" : "Stamp & mail to Jo"));
  } else if (i === 8) {
    const [title, a, b] = issue(s);
    body =
      choices(headlines, s.edition) +
      '<div class="issue"><em>Le Soir</em><hr>MONTRÉAL　 /　 18 XII ' +
      (s.adult ? "2026" : "1998") +
      "<h2>" +
      title +
      "</h2><p>" +
      a +
      " " +
      b +
      "</p></div>" +
      button("turnPage", digital ? "Next story →" : "Turn the page →");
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
      (digital ? "Chez Rita · To Jo’s door" : "Chez Rita · Depuis 1964") +
      '</small><div class="dish d' +
      s.dish +
      '"><i></i></div><h2>' +
      name +
      "</h2>" +
      ingredients +
      "</div>" +
      (ordered
        ? "<blockquote>" +
          (digital ? "Delivered · Jo<br>“" + there + "”" : here) +
          "</blockquote>"
        : button("order", digital ? "Deliver to Jo" : "Eat here")) +
      (ordered
        ? button("againMeal", "Order another")
        : remembered
          ? "<small>" +
            (digital
              ? "Your usual at the counter."
              : "“The same as Jo? I remember.” — Rita") +
            "</small>"
          : "");
  }
  ui.className = (digital ? "phone " : "") + "neighbour n" + i;
  ui.innerHTML =
    "<strong>" +
    shop.mark +
    "　" +
    (digital ? shop.app : shop.name) +
    "</strong>" +
    body +
    '<div class="actions">' +
    (digital ? button("home", "Home") : "") +
    button("close", "Close") +
    "</div>" +
    (digital ? removeButton(i) : "");
}
export function browseAction(s: State, i: number, action: string) {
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

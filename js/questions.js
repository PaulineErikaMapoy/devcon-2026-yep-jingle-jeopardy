// Jingle Jeopardy question bank
// Edit freely. Each category is one column on the board, and each question is one card in it.
// icon = the drawing beside the category name: music, movies, bulb, parol or tech.
// pts = what the card is worth (5 is the easiest, 50 is the hardest), q = question, a = answer.

window.CATEGORIES = [
  {
    name: "Music",
    icon: "music",
    questions: [
      { pts: 5, q: "Which singer is behind \"Love Story\" and \"Shake It Off\"?", a: "Taylor Swift" },
      { pts: 10, q: "Who is the King of Pop?", a: "Michael Jackson" },
      { pts: 30, q: "Which Filipino band sang \"Ang Huling El Bimbo\"?", a: "Eraserheads" },
      { pts: 50, q: "Which Filipino singer became the lead vocalist of the American band Journey in 2007?", a: "Arnel Pineda" },
    ],
  },
  {
    name: "Movies",
    icon: "movies",
    questions: [
      { pts: 5, q: "Which Disney movie features the song \"Let It Go\"?", a: "Frozen" },
      { pts: 10, q: "Who played Jack in the 1997 movie \"Titanic\"?", a: "Leonardo DiCaprio" },
      { pts: 30, q: "Who directed both \"E.T.\" and \"Jurassic Park\"?", a: "Steven Spielberg" },
      { pts: 50, q: "Which South Korean movie won the Oscar for Best Picture in 2020?", a: "Parasite" },
    ],
  },
  {
    name: "General Trivia",
    icon: "bulb",
    questions: [
      { pts: 5, q: "How many days are there in a leap year?", a: "366" },
      { pts: 10, q: "What is the largest planet in our solar system?", a: "Jupiter" },
      { pts: 30, q: "What is the chemical symbol for gold?", a: "Au" },
      { pts: 50, q: "What is the capital city of Australia?", a: "Canberra" },
    ],
  },
  {
    name: "Christmas Trivia",
    icon: "parol",
    questions: [
      { pts: 5, q: "What is the star-shaped Filipino Christmas lantern called?", a: "Parol" },
      { pts: 10, q: "How many dawn Masses make up Simbang Gabi?", a: "9" },
      { pts: 30, q: "Which city is known as the Christmas Capital of the Philippines?", a: "San Fernando, Pampanga" },
      { pts: 50, q: "Name all three gifts the Three Kings brought to baby Jesus.", a: "Gold, frankincense, and myrrh" },
    ],
  },
  {
    name: "Technologies",
    icon: "tech",
    questions: [
      { pts: 5, q: "Which company makes the iPhone?", a: "Apple" },
      { pts: 10, q: "What does CPU stand for?", a: "Central Processing Unit" },
      { pts: 30, q: "What does HTML stand for?", a: "HyperText Markup Language" },
      { pts: 50, q: "Who invented the World Wide Web?", a: "Tim Berners-Lee" },
    ],
  },
];

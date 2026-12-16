// Jingle Jeopardy — question bank
// Edit freely. Each question needs: cat ("pasko" or "devcon"), pts, q, choices (4), answer (index 0–3).
// DEVCON facts come from devcon.ph (Our Story and Leadership pages).
// Bonus tiles ("surprise") are mixed into the board automatically.

window.QUESTIONS = [
  // ---------- Paskong Pinoy ----------
  { cat: "pasko", pts: 100, q: "How many dawn masses make up Simbang Gabi?", choices: ["7", "9", "12", "5"], answer: 1 },
  { cat: "pasko", pts: 100, q: "What is the star-shaped Filipino Christmas lantern called?", choices: ["Belen", "Parol", "Banderitas", "Sulo"], answer: 1 },
  { cat: "pasko", pts: 100, q: "Which purple rice cake is steamed in bamboo tubes and sold outside churches after Simbang Gabi?", choices: ["Bibingka", "Kutsinta", "Puto bumbong", "Sapin-sapin"], answer: 2 },
  { cat: "pasko", pts: 100, q: "Which rice cake is cooked in a clay pot lined with banana leaves and often topped with salted egg?", choices: ["Bibingka", "Suman", "Palitaw", "Biko"], answer: 0 },
  { cat: "pasko", pts: 100, q: "What do Filipinos call the family feast on the night of December 24?", choices: ["Media Noche", "Noche Buena", "Merienda", "Fiesta"], answer: 1 },
  { cat: "pasko", pts: 100, q: "What does \"Maligayang Pasko\" mean?", choices: ["Happy New Year", "Silent Night", "Merry Christmas", "Good Morning"], answer: 2 },
  { cat: "pasko", pts: 100, q: "Which singer's \"Christmas in Our Hearts\" plays everywhere once the -ber months start?", choices: ["Gary Valenciano", "Jose Mari Chan", "Ogie Alcasid", "Martin Nievera"], answer: 1 },
  { cat: "pasko", pts: 100, q: "In which month do many Filipinos say the Christmas season starts?", choices: ["September", "November", "December", "October"], answer: 0 },
  { cat: "pasko", pts: 100, q: "What is the popular office-party gift exchange game called?", choices: ["Patintero", "Monito-monita", "Bahay-kubo", "Pabitin"], answer: 1 },
  { cat: "pasko", pts: 100, q: "What do carolers usually say when they arrive at your gate?", choices: ["Tao po! Namamasko po!", "Mabuhay!", "Salamat po!", "Paalam po!"], answer: 0 },
  { cat: "pasko", pts: 100, q: "What is a Belen?", choices: ["A Christmas ham", "A nativity scene", "A carol", "A lantern"], answer: 1 },
  { cat: "pasko", pts: 100, q: "Ninongs and ninangs are your…", choices: ["Cousins", "Godparents", "Neighbors", "Teachers"], answer: 1 },
  { cat: "pasko", pts: 200, q: "Simbang Gabi is also known as…", choices: ["Misa de Gallo", "Flores de Mayo", "Santacruzan", "Pabasa"], answer: 0 },
  { cat: "pasko", pts: 200, q: "Which round cheese, wrapped in red wax, sits on many Noche Buena tables?", choices: ["Kesong puti", "Queso de bola", "Cheddar", "Mozzarella"], answer: 1 },
  { cat: "pasko", pts: 200, q: "What ginger drink is often paired with puto bumbong and bibingka?", choices: ["Tsokolate", "Salabat", "Sago't gulaman", "Buko juice"], answer: 1 },
  { cat: "pasko", pts: 200, q: "Complete the carol title: \"Ang Pasko ay ___\"", choices: ["Darating", "Sumapit", "Masaya", "Narito"], answer: 1 },
  { cat: "pasko", pts: 200, q: "How many round fruits do many Filipino families prepare for New Year's Eve?", choices: ["7", "10", "12", "13"], answer: 2 },
  { cat: "pasko", pts: 200, q: "What does the Panunuluyan reenact?", choices: ["The Three Kings' journey", "Joseph and Mary looking for a place to stay", "The angels' song", "The flight to Egypt"], answer: 1 },
  { cat: "pasko", pts: 200, q: "What is another word for the Christmas gift or money that ninongs and ninangs give?", choices: ["Aguinaldo", "Pasalubong", "Abuloy", "Baon"], answer: 0 },
  { cat: "pasko", pts: 300, q: "Traditional parols are made from bamboo sticks and which paper?", choices: ["Papel de Hapon", "Manila paper", "Cartolina", "Newspaper"], answer: 0 },
  { cat: "pasko", pts: 300, q: "Which city holds the Giant Lantern Festival and is called the Christmas Capital of the Philippines?", choices: ["Vigan", "San Fernando, Pampanga", "Baguio", "Iloilo City"], answer: 1 },
  { cat: "pasko", pts: 300, q: "In Filipino tradition, who are the \"Tatlong Hari\"?", choices: ["The three shepherds", "The Three Kings", "The three angels", "Three saints"], answer: 1 },

  // ---------- DEVCON ----------
  { cat: "devcon", pts: 100, q: "In what year was DEVCON Philippines founded?", choices: ["2005", "2009", "2012", "2015"], answer: 1 },
  { cat: "devcon", pts: 100, q: "Who founded DEVCON Philippines?", choices: ["Winston Damarillo", "Dom De Leon", "Ariessa Ko", "Grah Dungca"], answer: 0 },
  { cat: "devcon", pts: 100, q: "What anniversary is DEVCON celebrating in 2026?", choices: ["15th", "16th", "17th", "20th"], answer: 2 },
  { cat: "devcon", pts: 100, q: "What are DEVCON 17's main brand colors?", choices: ["Red and green", "Purple and yellow", "Blue and orange", "Black and pink"], answer: 1 },
  { cat: "devcon", pts: 100, q: "Which DEVCON program is for young learners?", choices: ["DEVCON Kids", "PRO Summit", "DCTx", "CREST"], answer: 0 },
  { cat: "devcon", pts: 100, q: "Which DEVCON program celebrates women in tech?", choices: ["Campus DEVCON", "SheIsDEVCON", "DEVCON Kids", "PRO Summit"], answer: 1 },
  { cat: "devcon", pts: 100, q: "What kind of organization is DEVCON?", choices: ["A software company", "A government agency", "A volunteer-led non-profit", "A university"], answer: 2 },
  { cat: "devcon", pts: 200, q: "What is the DEVCON 17 theme?", choices: ["Code for the Future", "Engineering an AI-Ready Nation", "Build Beyond Borders", "Tech for Every Filipino"], answer: 1 },
  { cat: "devcon", pts: 200, q: "DEVCON is short for…", choices: ["Developer Conference", "Developers Connect", "Device Control", "Development Convention"], answer: 1 },
  { cat: "devcon", pts: 200, q: "How many DEVCON locations are there nationwide?", choices: ["7", "10", "13", "17"], answer: 2 },
  { cat: "devcon", pts: 200, q: "Which DEVCON program brings tech events to colleges and universities?", choices: ["Campus DEVCON", "DEVCON Kids", "SheIsDEVCON", "Educators"], answer: 0 },
  { cat: "devcon", pts: 200, q: "Which of these is a DEVCON location in Mindanao?", choices: ["Pampanga", "Laguna", "Davao", "Legazpi"], answer: 2 },
  { cat: "devcon", pts: 200, q: "Which of these is a DEVCON location in the Visayas?", choices: ["Iloilo", "Pampanga", "Laguna", "Bukidnon"], answer: 0 },
  { cat: "devcon", pts: 300, q: "Which DEVCON location is also the home of the Christmas Capital of the Philippines?", choices: ["Laguna", "Pampanga", "Cebu", "Bohol"], answer: 1 },
  { cat: "devcon", pts: 300, q: "What were DEVCON's first events in 2009 called?", choices: ["Hackathons", "Unconferences", "Bootcamps", "Meetups"], answer: 1 },
  { cat: "devcon", pts: 300, q: "Who is DEVCON's Executive Director?", choices: ["Winston Damarillo", "Dom De Leon", "Ariessa Ko", "Haifa Baluyos"], answer: 1 },
  { cat: "devcon", pts: 300, q: "Which DEVCON event is made for tech professionals?", choices: ["PRO Summit", "DEVCON Kids", "Campus Summit", "Hour of Code"], answer: 0 },
];

// Surprise tiles. type "add": team gets pts. type "swipe": team takes pts from a team of their choice.
window.SURPRISES = [
  { type: "add", pts: 100, title: "Pamasko!", text: "Ninong dropped by. Your team gets a free 100 points." },
  { type: "add", pts: 200, title: "Aguinaldo!", text: "A fat red envelope. Your team gets 200 points." },
  { type: "swipe", pts: 100, title: "Monito-monita swap!", text: "Pick a team and take 100 of their points." },
];

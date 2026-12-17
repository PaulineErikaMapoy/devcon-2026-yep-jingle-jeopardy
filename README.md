# DEVCON 2026 YEP Jingle Jeopardy

A team trivia board game for the DEVCON 2026 Year-End Party, built with the DEVCON 17 brand (purple `#4725BA`, yellow `#E8CA04`, Montserrat ExtraBold + Lexend).

**Play it:** https://francinejace.github.io/devcon-2026-yep-jingle-jeopardy/

No install, no build, no server. Open the link above, or open `index.html` in a browser (or use VS Code's **Live Server**) and put it on the projector.

## How to play

1. **How many teams:** type the number of groups (2 to 8) on the main screen, and set the number of cards and the timer length. Click **Next** or press Enter.
2. **Name the groups:** type in each group's name and click **Start the game**.
3. **Get the floor:** there are no turns. The first group to get the floor (raised hand, buzzer, whatever you like) wins the chance to pick. The facilitator taps that group in the **Who has the floor?** bar. Cards stay locked until a group has the floor.
4. **Pick a card:** the group calls a number and the facilitator clicks it. A question opens (Paskong Pinoy or DEVCON).
5. **Answer and reveal:** the facilitator clicks the group's answer, then **Reveal answer**. The game judges it and updates the score immediately.
6. **Wrong answer:** the correct answer stays hidden. Another group that hasn't tried yet can grab the floor and answer. Or pick **No one, show the answer**.
7. **Surprises:** some cards are bonuses for the group with the floor: *Pamasko!* (+100), *Aguinaldo!* (+200), or *Monito-monita swap!* (take 100 from another group).
8. **Back to the board** clears the floor for the next round. The game ends when every card is opened, or with **End game**.

**Opened cards lock for the session.** A card can't be reopened, and a question can't be closed without a result. Use the ±100 buttons on the scoreboard to fix any scoring mistakes.

The game saves to the browser's localStorage, so a refresh won't lose the board. **New game** starts over.

### Facilitator keys (while a question is open)

| Key | Action |
| --- | --- |
| 1–4 | Pick the answer the team gave |
| Enter | Reveal and judge |
| Space | Start / pause timer |

## Editing questions

All questions are in [`js/questions.js`](js/questions.js). Each one has a category (`pasko` or `devcon`), points (100/200/300), the question, four choices, and the index of the right answer. Every game draws a random half-and-half mix plus the surprise tiles.

DEVCON facts come from devcon.ph (Our Story and Leadership).

## Project structure

```
index.html          screens: setup, board, question card, winner
css/style.css       DEVCON 17 styling and animations
js/questions.js     question bank + surprise tiles
js/game.js          game logic, scoring, timer, confetti, sounds
assets/             DEVCON 17 logotype, star, rings, dots, fonts
```

Animations respect the system's "reduce motion" setting.

## Contributing

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): description`, for example `feat(board): add floor selector` or `fix(questions): correct simbang gabi answer`. Common types: `feat`, `fix`, `style`, `refactor`, `docs`, `chore`.

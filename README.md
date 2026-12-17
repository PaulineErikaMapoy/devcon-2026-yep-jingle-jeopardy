# DEVCON 2026 YEP Jingle Jeopardy

A team trivia board game for the DEVCON 2026 Year-End Party, built with the DEVCON 17 brand (purple `#4725BA`, yellow `#E8CA04`, Montserrat ExtraBold + Lexend).

**Play it:** https://francinejace.github.io/devcon-2026-yep-jingle-jeopardy/

No install, no build, no server. Open the link above, or open `index.html` in a browser (or use VS Code's **Live Server**) and put it on the projector.

## How to play

1. **How many teams:** pick 2, 3 or 4 teams (plus the number of tiles and the timer length), then click **Next**.
2. **Name the teams:** type in the team names. Player names are optional and show on the turn banner.
3. **Pick a parol:** the banner shows whose turn it is (team and player). The player calls a number and the facilitator clicks that tile.
4. **Answer:** a question opens (Paskong Pinoy or DEVCON). The facilitator clicks the choice the team gives, then **Reveal answer**. The game judges it automatically.
5. **Steal:** if the answer is wrong, the correct answer stays hidden. Choose a team to steal, click their answer, and reveal again. Or pick **No steal** to show the answer.
6. **Surprises:** some tiles are bonuses: *Pamasko!* (+100), *Aguinaldo!* (+200), or *Monito-monita swap!* (take 100 from another team).
7. Turns rotate team by team, and each team cycles through its 6 players. The game ends when every tile is opened, or with **End game**.

**Opened tiles lock for the session.** A tile can't be reopened, and a question can't be closed without a result. Use the ±100 buttons on the scoreboard to fix any scoring mistakes.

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

# DEVCON 2026 YEP Jingle Jeopardy

A team trivia board game for the DEVCON 2026 Year-End Party, built with the DEVCON 17 brand (purple `#4725BA`, yellow `#E8CA04`, Montserrat ExtraBold + Lexend).

**Play it:** https://francinejace.github.io/devcon-2026-yep-jingle-jeopardy/

No install, no build, no server. Open the link above, or open `index.html` in a browser (or use VS Code's **Live Server**) and put it on the projector.

## How to play

The board has four categories (**Music**, **Movies**, **General Trivia**, **Christmas Trivia**), each with cards worth **5, 10, 30, and 50** points. 5 is the easiest and 50 is the hardest. Two teams play.

1. **Set up the teams (optional):** click **+ Add members** on the scoreboard to type who is on each team, one name per line. You can rename Team A and Team B there too.
2. **Pick a card:** a team calls a category and points, and the facilitator clicks that card. The question pops up.
3. **Show answer:** after the teams answer out loud, click **Show answer**.
4. **Who got it right?** Click **Team A**, **Team B**, or **No one**. The score adds up by itself.
5. **Back to the board** is always at the top of the question. Going back before showing the answer leaves the card unplayed.
6. The winner shows when all 16 cards are played, or any time with **Show winner**. It works out who is ahead and by how much. You can still go back to the board from there.

**Gave points to the wrong team?** Click the played card again and pick the right team. The points move over.

The game saves to the browser's localStorage, so a refresh won't lose the board. **New game** clears the scores and keeps the team names and members.

### Facilitator keys (while a question is open)

| Key | Action |
| --- | --- |
| Enter | Show answer |
| Esc | Back to the board |

## Editing questions

All questions are in [`js/questions.js`](js/questions.js), grouped by category. Each one has its points (`pts`), the question (`q`), and the answer (`a`). Every game uses the same 16 questions, so change them there if you want a fresh round.

## Project structure

```
index.html          screens: board, question card, teams, winner
css/style.css       DEVCON 17 styling and animations
js/questions.js     categories, questions, and answers
js/game.js          game logic, scoring, confetti, sounds
assets/             DEVCON 17 logotype, star, rings, dots, fonts
```

Animations respect the system's "reduce motion" setting.

## Contributing

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): description`, for example `feat(board): add floor selector` or `fix(questions): correct simbang gabi answer`. Common types: `feat`, `fix`, `style`, `refactor`, `docs`, `chore`.

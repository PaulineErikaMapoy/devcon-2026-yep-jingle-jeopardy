# DEVCON 2026 YEP Jingle Jeopardy

A team trivia board game for the DEVCON 2026 Year-End Party, built with the DEVCON 17 brand (purple `#4725BA`, yellow `#E8CA04`, Montserrat ExtraBold + Lexend).

**Play it:** https://francinejace.github.io/devcon-2026-yep-jingle-jeopardy/

No install, no build, no server. Open the link above, or open `index.html` in a browser (or use VS Code's **Live Server**) and put it on the projector.

## How to play

The board has five categories (**Music**, **Movies**, **General Trivia**, **Christmas Trivia**, **Technologies**), each with cards worth **5, 10, 30, and 50** points. 5 is the easiest and 50 is the hardest. Two teams play.

1. **Title screen:** click **+ Add members** to type who is on each team, one name per line, and rename Team A and Team B if you like. **Mechanics** shows the rules to the room. Then click **Start the game**.
2. **Pick a card:** a team calls a category and points, and the facilitator clicks that card. The question pops up.
3. **Answer or steal:** the team that picked the card answers first. If they can't, anyone from Team A or Team B can steal it.
4. **Show answer**, then click who got it right: **Team A**, **Team B**, or **No one**. The points fly to the scoreboard and the score adds up by itself.
5. **Back to the board** is always at the top of the question. Going back before showing the answer leaves the card unplayed. Used cards turn grey and say which team got the points.
6. The winner shows when all 20 cards are played, or any time with **Show winner**. It works out who is ahead and by how much. You can still go back to the board from there.

**Gave points to the wrong team?** Click the played card again and pick the right team. The points move over.

The game saves to the browser's localStorage, so a refresh won't lose the board. **New game** clears the scores and keeps the team names and members.

### Facilitator keys (while a question is open)

| Key | Action |
| --- | --- |
| Enter | Show answer |
| Esc | Back to the board |

## Editing questions

All questions are in [`js/questions.js`](js/questions.js), grouped by category. Each one has its points (`pts`), the question (`q`), and the answer (`a`). Every game uses the same 20 questions, so change them there if you want a fresh round.

## Project structure

```
index.html          screens: title, mechanics, board, question card, teams, winner
css/style.css       DEVCON 17 styling and animations
js/questions.js     categories, questions, and answers
js/game.js          game logic, scoring, confetti, sounds
assets/             DEVCON 17 logotype, star, rings, dots, fonts
```

Animations respect the system's "reduce motion" setting.

## Contributing

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): description`, for example `feat(board): add floor selector` or `fix(questions): correct simbang gabi answer`. Common types: `feat`, `fix`, `style`, `refactor`, `docs`, `chore`.

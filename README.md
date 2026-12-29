# Hollowstay

Eleven claims were paid for disasters that had not happened yet. This morning, the first one fell.

**Play it in a browser: https://fredfesty.github.io/hollowstay/**

![Title](docs/title.jpg)

An original side-view science-fiction adventure in the spirit of the early nineties: weighty running jumps, ledge climbs,
rolls, careful gunfights with a folding shield, people to talk to, and a mystery that is mostly paperwork.
Its name, world, characters, story, places, pictures and music were all made for this game.

You are Odile Marrack, loss adjuster, in a city hung on seven cables under the clouds of a planet with no ground.
Six places, two endings, three levels of difficulty. The game saves at every checkpoint.

| | Keyboard | Gamepad |
|---|---|---|
| Run, climb, crouch | arrows or WASD | stick |
| Walk | Shift | RB |
| Jump, clamber | Space | A |
| Riveter | X or K | X |
| Shield (open it late to send a shot back) | C or L | LB |
| Talk, read, use | E or Enter | Y |
| Pause, the Folder, volumes | Esc or P | Start |

M sound, 0 full screen, 9 picture quality. Touch controls appear on phones and tablets.

## How it is made

One self-contained `index.html`, no libraries. The models are sculpted in code (`tools/models`), the pictures come from a
WebGL2 renderer (`src/gfx`), and the music is written as notes for a software synthesizer (`src/audio`).

    node tools/bake.mjs          # sculpt the models (needed once after cloning)
    node tools/build.mjs         # write index.html
    node tools/bodytest.mjs      # movement rules
    node tools/fighttest.mjs     # fight rules
    node tools/walk.mjs          # a pretend player finishes every place
    node tools/playthrough.mjs normal row   # the whole game in the real page, by key presses
    node tools/fuzz.mjs pad      # gamepad, touch or random keys

A push to `main` publishes the committed `index.html`.

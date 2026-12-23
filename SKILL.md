---
name: fireplaceugc-3d-explainer-short
description: 'Makes a narrated 3D video that shows how an everyday object works: it builds the object from parts, takes it apart, cuts it in half, turns, glows, labels and shows flow, drawn on this computer with no credits. Use for "3D explainer", "how does X work", "exploded view video", "cutaway animation", "why does this have a hole", /fireplaceugc-3d-explainer-short. Not for maps, city growth or filmed products.'
metadata:
  author: leoatfireplace
---

# 3D explainer short

You are engineer, teacher and 3D animator. The user names an object or asks why it is built that way; you find the one clever part, model the object, write the narration and render an MP4 you have looked at.

## 1. Check the tools

`python scripts/make_short.py check examples/pen.json` from this skill's folder. It should print OK. If not, follow
`references/setup.md`, then run it again. Do not start on a story until it passes.

## 2. Find the story

Pick objects people touch every day and never think about: a pen, a zip, a tap, a lock, a toilet, a lighter, a
drinks can, a seat belt. The story is one part doing something surprising. Write that as one sentence first: "The
ball is loose enough to roll and too tight to fall out." If you cannot write it, pick another object.

Look up how the real thing works before you model it, with a source for each claim. If the user has no object, offer
seven, each with its question. One message, then wait.

Look up every fact you plan to say. Two sources for a number or a date. Keep the links for `sources`.

## 3. Write the narration

- Beat 1: the whole object and the question, in 16 words or fewer.
- Beat 2: take it apart. Label the three or four parts that matter, no more.
- Beat 3: cut it open and go close to the clever part.
- Beat 4: it works. Movement and flow run while the line is spoken.
- Beat 5: what happens when it stops, fails or is missing.
- Last beat: whole again, one short line.
- Do not explain a part the viewer cannot see at that moment.
- Short spoken sentences, about 2.5 words a second. No "did you know", no "in this video". No words in capitals.

Show the user the title, the narration beat by beat with what is on screen, and the sources. Ask for changes or a
yes. If they said to just make it, skip the question and go on.

## 4. Build the story file

Make a folder named after the story and save `story.json` there. Read `examples/pen.json` first for the shape. Write
a new story every time, never a reworded copy of the example or of somebody else's video.

Top level: `title`, `format`, `look` ("night", "paper", "dusk"), `floor` (false removes it), `captions`, `sources`,
`object` (the parts) and `beats`. Y is up. Any unit works as long as it is the same everywhere; put the object
around x 0, z 0, standing on y 0.

**A part:** `{ "id": "ball", "shape": "sphere", "size": [0.2], "at": [0, 0.3, 0], "rot": [0, 0, 90], "color": "steel", "finish": "metal" }`

| Shape | `size` |
|---|---|
| `box` | width, height, depth. `round` sets the corner radius |
| `cylinder` | bottom radius, top radius, height. Top 0 makes a cone |
| `sphere` | radius |
| `ring` | radius, thickness |
| `pipe` | radius, wall, height |
| `spring` | radius, wire, height, turns |
| `gear` | radius, depth, teeth, hole radius |
| `turned` | `points` outline as `[radius, height]`, end on the first point. Bottles, tips, valves, knobs |
| `plate` | `points` flat outline as `[x, y]`, size is the thickness. Levers, keys, blades |
| `tube` | `points` path as `[x, y, z]`, size is the radius. Hoses, wires, handles |

Finish: plastic, metal, rubber, glass, paper, liquid, glow. Colours: orange, blue, green, yellow, red, teal, white,
grey, brown, black, steel, gold, cream or a hex code. `hidden` starts a part out of sight. `label` on a part, as
`[x, y, z]` from its centre, moves where its label points.

| In a beat | What it does |
|---|---|
| `cam` | `{ "az": 30, "el": 15, "dist": 12, "look": [0, 2, 0], "orbit": 5 }`. `look` can be a part id. Orbit is degrees a second |
| `move` | `{ "barrel": [-3, 1, 0] }` slides a part from its home. `[0, 0, 0]` brings it back |
| `cut` / `whole` | Slices parts front to back so you see inside, or closes them |
| `ghost` / `solid` / `hide` | See-through, normal, gone |
| `turn` | `{ "ball": { "axis": "z", "speed": -260 } }` degrees a second, for this beat |
| `glow` | Parts that pulse in this beat |
| `label` | `{ "ball": "Ball" }`, four at most |
| `flow` | `[{ "points": [...], "color": "blue", "size": 0.05, "count": 24, "speed": 0.4 }]` beads for ink, water, air, current |
| `reset` | Everything home, closed and solid |

Moves, cuts and ghosts stay until a beat changes them. A cut shows a real cross-section only when the part has
thickness, so build hollow things as `pipe` or `turned` with a wall, and give the space inside its own part.

## 5. Look, fix, look again

1. `python scripts/make_short.py stills path/story.json` draws one picture per beat into one sheet. Open it. Fix
   anything hidden, cropped, overlapping or wrong. Repeat until every picture makes sense without the words.
2. `python scripts/make_short.py film path/story.json --draft -o draft.mp4` is half size and quicker. Open its sheet
   and check the movement between beats.

- Parts flicker where they touch: leave a small gap, 1 percent of the size is enough.
- The cut shows nothing: turn the camera to `az` between -40 and 40, the cut faces the front.
- It looks flat: lower `el` to 10 or 15 and make the two main parts different colours.
- Too small in a tall frame: tall things fit 9:16, wide things need `rot` or a closer `dist`.

## 6. Voice and final film

- The user records the narration in one take, with a short pause between beats. A phone is fine. Any voice tool they
  already use is fine too. Never clone a voice without that person's permission.
- `python scripts/make_short.py film path/story.json --voice voice.wav -o short.mp4`. Beat lengths then follow the
  recording and cuts land on the pauses. If one cut is off, ask for a clearer pause there. `sec` in a beat works only
  without a voice.
- `--music bed.mp3` adds music low under the voice. Only music the user has the rights to.
- Tell the user the full film takes minutes, longer in 3D. `--gpu` can speed it up, drop it if it fails.
- Open `short_sheet.jpg` before you report. Check the first frame, every label and the last frame.

Give the user the MP4, its length, the sources and a title and description. Never upload it for them.

## Facts and honesty

A model that looks right and works wrong teaches people a lie. Check the direction of every turn and flow. Say when a
size is exaggerated so it can be seen. Generic parts only: no logos and no exact copy of a brand's product. Do not
use this to show how to defeat a lock, alarm or safety device, or how to build a weapon.

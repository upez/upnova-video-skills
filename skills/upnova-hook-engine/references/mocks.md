# Mocks: block templates for every hook

Each of the 25 reels has a template: a vertical 1080x1920 mock of its opening, built only from blocks.
See all of them at once in `mocks/sheet-with-2d-blocks.jpg`.

| Layer | What it is | What it shows |
| --- | --- | --- |
| 3D blocks | the scene the camera sees | one plain grey figure, its pose and framing, and a table when the pose needs one |
| 2D blocks | flat graphics added in the edit | where banners, cards, captions, screenshots and steppers sit. Text is plain bars |

**Mocks stay generic on purpose.** No face, hair, clothes, gender, room or real words: video models copy
whatever they see. The setting, props, wording and timing belong in the written option.

Every template renders twice from the same spec:

- `mocks/with-2d-blocks/reel-NN.jpg`: both layers. For choosing a hook and as the layout for the edit.
- `mocks/avatar-clean/reel-NN.jpg`: 3D blocks only. For avatar video generation.

## Avatar video generation: remove the 2D blocks

**Never give a `with-2d-blocks` picture to an image or video model.** Use `avatar-clean`, where the 2D
layer was never drawn. Then:

1. Use the clean mock only as the reference for framing, pose and hands. The avatar, clothes, props and
   room come from their own references or the prompt. Say so, for example: "Image 3 is a rough block
   layout. Match only its framing and pose. Do not copy its grey blocks or its empty background."
2. `talking-head-prompt` owns the render: its camera, hands-visible, pose and approval rules win over
   the mock. Many reels (such as 2, 4, 6, and 8 to 15) keep at least one hand partly or fully out of frame,
   so change the pose or framing first when that rule applies.
3. Put the 2D blocks back in the edit with `upnova-reels-video`, at the spec's positions.

Reels 6, 19 and 23 show the presenter in a window. Their clean version is the full 9:16 shot;
the edit crops it into the window. Reels 16, 17 and 18 have no presenter, so they have no clean version.

## Render

```
node scripts/mock/render.mjs <spec.json or folder> --out <folder> [--sheet] [--cols 3]
```

Needs Node 18+ and Google Chrome (or set `CHROME_PATH`). Nothing to install (three.js 0.188.0 is bundled in
`scripts/mock/vendor`). To rebuild the library pictures after changing a template, run it
with `mocks/templates --out mocks --sheet`.

## Spec format

Positions on screen are pixels on a 1080x1920 canvas. Room positions are metres.

**`scene`** (3D blocks)

- `camera.head`: `{x, y, h}`, the head's centre and height on screen. The camera moves itself to
  match. Optional `fov` (30 normal, 50+ selfie), `height`, `angle`. For wide shots use `pos` + `look`.
- `presenter`: `pose` (`desk`, `clasped`, `chin-clasp`, `lap`, `talk-left`, `talk-both`, `chin-left`,
  `chin-right`, `chin-open`, `selfie-left`, `selfie-right`, `hand-up`, `point-up`, or two `[x, y, z]`
  hand positions, screen left first), `standing`, `yaw`, `lean`, `nod`, `tilt`, `turn`
- `props`: `desk`, or `block` with `size` and `at`. Only what the pose needs
- `people` for more than one person, `objects` (`phone`, `display`) when there is no presenter

**`overlay`** (2D blocks, drawn in order; `x`, `y` is the block's centre)

- Types: `banner`, `card`, `pill`, `caption`, `shot` (screenshot, photo or clip), `browser`, `address`,
  `profile`, `levels`, `letter`, `rows` (phone screen), `person`, `paper`, `timeline`, `disc`, `arrow`
- `text` is a string, or one string per row. **It is never drawn.** It is a note about what goes there,
  and it sets how many bars there are and how long they are. `size` is the font size.
- `"at": 0.5` means it enters at 0.5s: the mock draws a dashed outline. Blocks without `at` are on
  screen at 0:00.
- `"behind": true` puts a block behind the presenter.

**`window`**: shows the presenter in a cut-out window on a flat canvas (reels 6, 19, 23).
**`"avatar": false`**: no presenter, so no clean version is written.

## How exact the templates are

Blocks on screen at 0:00 follow the reel's frame. Dashed blocks come from the written
breakdown, so their time is from the library and their exact place is our estimate. Reel 6 follows the
poster, because its video is missing.

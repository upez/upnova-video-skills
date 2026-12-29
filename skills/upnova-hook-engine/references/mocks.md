# Mocks: block templates for every hook

Each of the 25 reels has a template: a vertical 1080x1920 mock of its opening, built only from blocks.
See all of them at once in `mocks/sheet-with-2d-blocks.jpg`.

| Layer | What it is | What goes in it |
| --- | --- | --- |
| 3D blocks | the scene the camera sees | presenter, hands, held props, desk, room, light, framing |
| 2D blocks | flat graphics added in the edit | banner, cards, captions, screenshots, steppers, phone screen content |

Every template renders twice from the same spec:

- `mocks/with-2d-blocks/reel-NN.jpg`: both layers. For choosing a hook and as the layout for the edit.
- `mocks/avatar-clean/reel-NN.jpg`: 3D blocks only. For avatar video generation.

## Avatar video generation: remove the 2D blocks

**Never give a `with-2d-blocks` picture to an image or video model.** Use `avatar-clean`, where the 2D
layer was never drawn. Then:

1. Use the clean mock only as the reference for framing, pose, hands, props and room. The avatar's
   face, clothes and the real room come from their own references. Say so in the prompt, for example:
   "Image 3 is a rough block layout. Match only its framing, pose and object positions. Do not copy
   its block look, its face or its colours."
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
`scripts/mock/vendor`). It warns when
placeholder text is left in a spec. To rebuild the library pictures after changing a template, run it
with `mocks/templates --out mocks --sheet`.

## Spec format

Positions on screen are pixels on a 1080x1920 canvas. Room positions are metres.

**`scene`** (3D blocks)

- `room`: `studio`, `slat-wall`, `concrete`, `office`, `garage`, `loft`, `car`, `street`, `cabin`,
  `kitchen`, `terrace`, `porch`, `plain-wall`, `dining`, `den`, `lounge`, `loungeDark`, `backdrop`,
  `brick`, `canvas` (no room)
- `mood`: `day`, `studio`, `warm`, `moody`, `night`
- `camera.head`: `{x, y, h}`, the head's centre and height on screen. The camera moves itself to
  match. Optional `fov` (30 normal, 50+ selfie), `height`, `angle`. For wide shots use `pos` + `look`.
- `presenter`: `pose` (`desk`, `clasped`, `chin-clasp`, `lap`, `talk-left`, `talk-both`, `mic-left`,
  `mic-right`, `mic-open`, `selfie-left`, `selfie-right`, `count`, `point-up`, or two `[x, y, z]` hand
  positions, screen left first), `hold` (`mic`, `pencil`), `standing`, `yaw`, `lean`, `nod`, `tilt`,
  `turn`, and looks: `top`, `hair`, `pants`, `cap`, `beard`, `glasses`, `longHair`, `bareArms`
- `props`: `desk`, `chair`, `desk-mic`, `stool`, or `block` with `size`, `at`, `color`
- `people` for more than one person, `objects` (`phone`, `rail`) when there is no presenter

**`overlay`** (2D blocks, drawn in order; `x`, `y` is the block's centre)

- Types: `banner`, `card`, `pill`, `caption`, `shot` (screenshot, photo or clip), `browser`, `address`,
  `profile`, `levels`, `letter`, `rows` (phone screen), `person`, `paper`, `timeline`, `reel`, `arrow`
- `text` is a string or one string per row. `size` is the font size, `tone` is `green`, `dark` or `white`.
- `"at": 0.5` means it enters at 0.5s: the mock draws a dashed outline and a time tag. Blocks
  without `at` are on screen at 0:00.
- `"behind": true` puts a block behind the presenter.

**`window`**: shows the presenter in a cut-out window on a flat canvas (reels 6, 19, 23).
**`"avatar": false`**: no presenter, so no clean version is written.

## How exact the templates are

Blocks on screen at 0:00 follow the reel's frame. Blocks tagged "in at" come from the written
breakdown, so their time is from the library and their exact place is our estimate. Reel 6 follows the
poster, because its video is missing. Banner and card colours use the Upnova look, not the reel's.
The presenter is a generic block figure, not a likeness of the creator.

# The draft kit

`scripts/kit` turns a `film.json` into a 1080x1920 draft: stand-in presenter, captions, widgets, grid and circles.
Silent and 30fps, unless windows style uses a filmed clip or sounds. It is for drafts. Final captions and footage belong to `upnova-reels-video`.

```
node scripts/kit/render.mjs film.json --widgets --out widgets.png     # every widget whole, with this film's shop
node scripts/kit/render.mjs film.json --map --out map.png             # canvas style: the whole sheet, camera stops numbered
node scripts/kit/render.mjs film.json --check                         # only the warnings
node scripts/kit/render.mjs film.json --stills 2.5,4.1 --out s.jpg    # a sheet of frames
node scripts/kit/render.mjs film.json --out draft.mp4                 # the whole draft
```

Needs Node 18+, Chrome (or `CHROME_PATH`), ffmpeg, and puppeteer-core (found in HyperFrames, in the global npm
folder, or through `PUPPETEER_CORE`). The figure comes from `upnova-hook-engine` and the font from
`upnova-illustrations`, so install the skills together.

## Widgets

Every widget is code, drawn live from data: change the data and the whole widget changes with it. Nothing is a
recording or a screenshot. They are written for this skill to look like Upnova's widgets, with placeholder products.

| `widget` | Shows | `changes` can set | Parts to circle or zoom to |
|---|---|---|---|
| `bundle-builder` | The bundle page: products, deal tracker, button | `items` in the bundle | `title`, `product-1`, `add-1`, `price-1`, `message`, `deal`, `slots`, `slot-1`, `details`, `button`, `tracker` |
| `cart` | Cart with the deal bar on top and the cross-sell below | `items` in the cart | `header`, `count`, `deal`, `deal-title`, `deal-bar`, `next-tier`, `tier-1`, `item-1`, `item-price-1`, `cross-sell`, `checkout`, and every cross-sell part |
| `cross-sell` | The cross-sell row alone | `items` in the cart | `headline`, `offer-1`, `offer-tag-1`, `offer-price-1`, `old-offer-price-1`, `offer-add-1` |
| `shop-page` | A shop's home page with a deal banner | nothing, scroll it | `banner`, `banner-text`, `logo`, `product-1` |
| `report` | The upsell report made for one brand | nothing, scroll it | `hero`, `brand`, `brief`, `goal`, `strategy`, `offers`, `offer-1` |
| `picture` | A real Upnova screen, from a picture | nothing | the ones you name |
| `comment-box` | A comment being typed, over the presenter | `typed`, 0 to 1 | `text`, `send` |

`picture` is for a finished ad: `"data": { "image": "report.png", "parts": { "strategy": [120, 840, 900, 210] } }`. Parts are left,
top, width and height in the picture's own pixels. It can't follow a new deal, so take a new picture when the deal changes.

Numbered parts go up (`slot-2`, `item-3`). A wrong name stops the render and lists the parts there are.

**Need something else?** Edit the widget's file in `scripts/kit/widgets`, or add one: a function `(data, state) => HTML`,
430 pixels wide, with `part("name")` on anything a line may be about. Add it to `WIDGETS` in `kit.js`. Work from what
the editor describes or shows you. Don't paste code from Upnova's private widgets repo: this repo is public.

## film.json

Times are film seconds. `example/film.json` (card), `example/film-canvas.json` (canvas) and
`example/film-windows.json` (windows) tell the same short story and run as they are. The cross-sell shows inside the cart.

### In every style

- **shop**: used by every widget. `name`, `currency`, `locale`, `brand` and `sale` colours, `tiers`
  (`{ "quantity": 2, "percent": 10 }`) and `products`: `name`, `price`, and either a flat `shape` (`candle`, `mug`,
  `bottle`, `box`, `shirt`) with a `color`, or `image`, a photo next to `film.json`. Give at least 4 products.
  Discounts, totals, "1 more for 10% off" and the banner text are worked out from this, so they can't disagree.
- **captions**: `[start, end, text]`. `a|b` puts `a` in a green pill (offer names).
- **banner**: `rows` and `until`.
- **hands** (optional): `[second, pose]` with `rest`, `open`, `left`, `right`, `clasp`, `near`.

### Card style (`"style": "card"`, or nothing)

- **shots**: when one is on, the presenter is small and the grid shows. Each has `from`, `to`, `widget`, and:
  - **data**: this shot's own wording, over the shop's (`"deal": "Summer deal"`, `"title"`, `"text"`...).
    The words each widget takes are in `defaults` at the top of its file.
  - **state**: how it starts, such as `{ "items": 1 }`.
  - **changes**: `{ "at": 4.4, "set": { "items": 2 }, "take": 0.3 }`. The widget animates to it.
  - **views**: what part is seen. `"focus": "deal", "w": 220` zooms in and puts that part **in the vertical middle**.
    `w` is how many widget pixels fit across: 430 is the whole width, 200 is close. `"across": "slots"` centres
    side to side on another part, so the words around the detail aren't cut. `"top": 0` is for a wide shot.
    Later views need `at`, and `move` for how long the slide takes.
  - **circles**: `{ "part": "deal", "from": 5.5, "to": 6.2 }`. It measures the part and fits itself around it.
  - **hide**: `{ "parts": ["products"], "from": 4.6 }` removes stray bits at the edge of a zoom (`to` brings them back). Hide something only
    while it is out of view, or it will blink.

Where the view goes past the widget's real edge, the grid shows. So a detail near the top can still be centred.

**Timing a circle:** end the old one before the view slides, start the next when the slide ends, and start it about
0.1s before the spoken word so it closes on it.

### Canvas style (`"style": "canvas"`)

No widget shots here: everything lies on one sheet, under **canvas**. Only `comment-box` stays in `shots`, because it
sits on the presenter. One pixel on the sheet is one widget pixel, so a widget is 430 wide.

- **on**: `[[3, 17]]`, when the canvas shows. The rest of the time the presenter fills the frame.
- **widgets**: `id` (your own short name), `widget`, and `data`, `state`, `changes`, `hide` as in card style. They are laid
  out left to right with room for notes between them. Give `x` and `y` to place one yourself.
- **camera**: the stops, in order. `focus` is a named part, always as `id.part` (`cart.deal`), and it lands in the vertical
  middle. `w` is how wide the picture is: 520 shows a whole widget, 330 is close. Every stop after the first needs
  `at`, when the camera leaves, and `move`, how long it travels (1 if left out).
  `across` centres side to side on several things together, so all of them fit:
  `["cart.offer-1", "note:already {percent} off"]`. Write a note there exactly as in the marks.
- **marks**: what the pen draws, each with `from`, and `to` if it should go away again. Otherwise the ink stays.
  - `{ "circle": "cart.deal" }` fits itself around the part.
  - `{ "note": "out of sight", "by": "shop.product-3" }` writes beside the widget, level with that part. A list of words makes
    several lines. `side`: `right` (default), `left`, `above`, `below`. `size`: 38 if left out. `arrow`: `part` points at the part,
    `up` and `down` just point that way.
  - `{ "path": ["shop.product-1", "cart.deal"] }` is the black arrow from one widget to the next. Start it with the camera move.

**Numbers in notes:** write `{saved}` or `{percent}` and the widget fills them in, so a note can't disagree with the
deal. They work beside `bundle-builder` (what the bundle saves so far), `cart` and `cross-sell` (what one more item saves).

**The pen writes** a to z, 0 to 9 and `$ € £ % . , ' ! ? - + = & / :`. Capitals become small letters. Letters are strokes in
`scripts/kit/pen.js`, so it needs no font.

**Changed the shop or the deal?** Circles, notes and the camera find their parts again. Still run `--check`: a longer price
can make a note too wide for its picture. And change the captions if the numbers in the script changed.

### Windows style (`"style": "windows"`)

No `shots`: everything is under **windows**, the comment box too. Each has `widget`, `from`, `to`, and `data`, `state`,
`changes`, `hide` as in card style, plus:

- **enter**, **leave**: `left`, `right`, `top`, `bottom` or `none`. It comes in from the bottom and leaves to the left if left
  out. The last windows usually get `"leave": "none"`.
- **views**: as in card style, `focus`, `across`, `w`, `top`, and later views with `at` and `move`. A view can also have a
  **size**, which is kept until the next one changes it:

  | `size` | Where |
  |---|---|
  | `big` (default) | In front of the presenter, 1000 x 900 |
  | `small` | Top left, beside the head, 500 x 450 |
  | `top` | On the wall behind the head, 1000 x 740 |
  | `strip` | On the wall above the head, 1000 x 366, with room for the comment box below |

- **boxes**: `{ "part": "deal", "from": 5.2, "to": 5.9 }`, the dashed red box. A window moves for 0.45s after `at`, so start
  the box after that.
- **clicks**: `{ "part": "add-2", "at": 4.6 }`. The cursor comes, clicks and goes. Put the `change` at the same second.
- **chips**: `{ "text": "{percent} off", "from": 5.3, "to": 5.9 }`, the green result. `{percent}` and `{saved}` come from the widget.

In the film itself:

- **banner**: one frosted strip. `"y": 500` moves it, so it touches the hair but no word is behind the head.
- **sounds**: `[[2.05, "chime"], [5.3, "tick"]]`, the second of the loudest instant. They were made with
  [Earshot](https://github.com/Leonxlnx/earshot), and follow the loudness of the clip's voice.
- **footage**: the filmed presenter instead of the grey figure. Cut them out once, about 5 seconds per second of video:

  ```
  pip install onnxruntime numpy
  python3 scripts/cutout.py clip.mp4 cutout/
  ```

  Then `"footage": "cutout"`, or `{ "dir": "cutout", "crop": { "x": 60, "y": 0, "w": 600 } }` to come closer (in pixels of the cut-out
  frames, height follows from 9:16). The draft takes the clip's own voice and frame rate. The script downloads a
  matting model once ([Robust Video Matting](https://github.com/PeterL1n/RobustVideoMatting), GPL-3.0). The clip never leaves the computer.
  Keep `cutout/` out of this repo.

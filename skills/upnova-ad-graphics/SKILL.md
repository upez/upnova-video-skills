---
name: upnova-ad-graphics
description: "Plan and make the graphics in an Upnova talking-head ad. From a script, gives a line-by-line plan: which lines name a thing and get a graphic, which stay on the talking head, and the one detail to circle. Three editing styles to pick from: canvas (one big sheet, a moving camera, handwritten circles and notes), card (one widget at a time) or windows (store windows fly in front of the presenter and sit behind their head). Builds a rough draft only after the editor approves the plan, with Upnova-style widgets drawn in code (bundle builder, cart with deal bar, cross-sell, shop page with a banner, upsell report, comment box) that can be changed for every script. Use when the editor asks 'where should the graphics go', 'plan the visuals for this script', 'what do I show on this line', 'make the graphics for this ad', 'people don't know where to look', or wants a rough draft before filming. Never writes or changes the script. For the opening banner use upnova-text-banner; for the whole first frame use upnova-hook-engine; for captions and the final edit use upnova-reels-video."
---

# Upnova Ad Graphics

**Before anything else, update the skills.** Run the update check (silent, cached for 4 hours,
never blocks):

```
<this skill's folder>/scripts/check-update.sh
```

If it prints that a new version is available, re-read this SKILL.md after
it finishes: the rules below may have changed. If the script is missing or fails, continue with
what's installed.

## What this skill does

Takes a talking-head script and decides, line by line, what is on screen. `GUIDE.md` explains it to editors.

1. **Style**: canvas, card or windows. Ask before planning.
2. **Plan**: a table of every line. No building or rendering.
3. **Draft** (only after the editor says yes to the plan): a rough silent video with the graphics in place.

| Job | Skill |
| --- | --- |
| Words of the banner on the first frame | `upnova-text-banner` |
| **Which lines get a graphic, what it shows, where to look** | **this one** |
| Captions, real footage, final edit | `upnova-reels-video` |

**Never change the script.** Quote each line word for word.

## Son's rules, for every style

Quotes are Son's own words, from feedback on one ad.

1. **It is a talking head with graphics, not an animated video.** "The video is supposed to be a talking head."
2. **A graphic only when the line names a thing.** "Visuals are needed when scripts mentions a thing, like an
   upsell, a cart, some widget, candles, tables". The first frame is no exception: if its line "doesn't mention
   any 'thing'", "there's no need for visuals" (the text banner is separate).
3. **Everything else goes back to the person.** "Any non-visual stuff should point back to the talking head."
4. **Simple and flat.** "I want simple animations and I prefer flat instead of 3D." Don't "overdo the
   animation with balloon stuff": show the thing itself, never a metaphor for the line.
5. **Slow 3D has one use.** It "should only be used when trying to make a software feature look super
   impressive, but not good as explainer." If the line explains how something works, stay flat.
6. **Say where to look.** "Because the widget has multiple detail, if you don't use ellipsis, or arrows,
   people don't know what they are supposed to look at."
7. **Point with a circle, never with light.** "Circling is enough, you don't need to control light." So no
   dimming, spotlight or blur on the rest. Canvas style adds a short handwritten note; card style is circles only. Windows style
   uses a dashed red box instead, as in the reel it comes from. Still no dimming.
8. **Zoomed in? The detail sits in the vertical middle.** "If you plan to zoom into the detail, have it so
   that the detail stay in the middle vertically."
9. **Light grid behind a widget.** On a plain background use a grid, "like an exam paper sort of thing, but
   don't make it too bold. Make it semi-transparent. So that it doesn't blend into the widget."
10. **Build widgets in code, don't record them.** "It shouldn't record a real Upnova widget, you'll lose
    flexibility." So no screen recordings, screenshots or case study clips of a widget. Products, prices, deal,
    wording, layout and animation can all change with the script. **One exception:** a finished ad in windows style has to
    show Upnova's own screens, see below.
11. **The graphic has to be the thing the line names, not a stand-in.** On cart and bundle crops over "a personalized
    upsell strategy": "the visual assets don't support that". The upsell report did.

## The three styles

| | **Canvas** (recommended) | **Card** | **Windows** |
| --- | --- | --- | --- |
| Looks like | `images/style-canvas.jpg` | `images/style-card.jpg` | `images/style-windows.jpg` |
| Top of the frame | "Top half is completely a canvas": every widget lies on one sheet of grid paper | One widget at a time, on the grid | The presenter fills the frame. A window covers them, or sits on the wall behind their head |
| Getting to the next thing | "Camera moves to direct what should be in the frame" | A hard cut, or a slide inside the same widget | Windows fly in and out fast, with motion blur, and zoom inside themselves |
| Pointing | "Hand writing circle & annotation": a red circle and a short note, drawn live | A red circle | A dashed red box, a big black cursor that clicks, a green chip with the result |
| Feels like | Someone explaining on paper | Clean product shots | A fast walk through a live store |

Son on canvas: "that's actually a lot better. Make this a different editing style, maybe editor can choose the
editing style when editing."

Windows comes from a reel Son picked (instagram.com/p/DdCC1ryP-xQ). Son on the first try: "The style is correct, but you're
using assets that are not from Upnova." Then, with Upnova's real cart and bundle builder: "good". So:

- **Draft:** the kit's drawn widgets are fine. Say they are placeholders.
- **Finished ad:** swap in Upnova's own screens before calling it done: the `picture` widget with real pictures of the
  widget or report (`references/kit.md`). Ask the editor for them. Keep them out of this repo, it is public.

## Defaults that can change

These come from the drafts Son reviewed, not from a rule Son stated. Use them, but change them when asked, and
don't call them Son's rules.

All styles:

- Hard cuts between the full-size presenter and the graphics. They arrive on the word that names the thing.
- "Vertical middle" is the middle of the graphic's own area, not of the whole 1080x1920 frame.
- The circle is red (`#F0352B`) with a thin white edge, looks hand-drawn, and draws itself.
- One circle in the picture at a time.
- Before filming, a plain grey 3D block figure stands in for the presenter. No AI avatar unless asked.
- The widgets look like Upnova's, but use placeholder products and flat drawings until the editor gives real ones.
- Silent: no generated voice, music or sound effects unless asked. Windows style has a few quiet ones, see below.

Canvas:

- The canvas fills the top half, edge to edge (1080 x 960). The presenter is in the bottom half.
- The camera glides and **settles before the pen starts**. Moves take 0.6 to 1.1s, a circle 0.45s, a note 0.6s,
  so a detail needs about 1.5s of speech. Shorter than that, let it share a stop with its neighbour.
- Notes are 1 to 4 plain words that add what the widget doesn't say ("out of sight", "$6 off"). Never repeat the
  caption. Not every detail needs one. They sit on empty paper, never on a widget.
- A black hand-drawn arrow leads from one widget to the next while the camera travels.
- Ink stays on the paper, except a circle that would still be in the picture at the next detail.

Card:

- The widget sits at x 35, y 150, 1010 x 690, and the presenter is smaller below it.
- The circle draws in about 0.25s and leaves when the line moves on. If the next detail is in the same widget,
  the view slides so that one is in the middle too.
- A wide shot that isn't zoomed keeps the page as it is, so its circle can sit high (a banner at the top of a shop page).
- Grid: 54px squares, 2px lines, dark ink at 12%, never moving, only while a widget is on screen.
- The widget ends at its real edge, with grid around it. No blank strip added to centre something.

Windows:

- The presenter needs clear wall above the head: the top third of the frame. Crop the clip if there is too little.
- A big window covers the face, so it stays **under 5 seconds**, then shrinks to the top left, moves behind the head, or leaves.
- One box at a time, only on a window that has stopped moving. Its words are at least 34px tall: zoom in first if not.
- The opening is one window behind the head, with the banner as a frosted glass strip.
- Captions are small white pills on the chest, 1 to 4 words.
- The last thing shown stays on the wall behind the head until the end, above the comment box.
- Sound effects are few and soft: one chime as the opening clears, and a tick on about one key moment in five (a chip, a click
  that matters, the last window). No whooshes. Son on louder ones: "I don't like the soundfx, they are not smooth."

## Step 1: Ask for the style

If the editor already named one, use it. Otherwise read the script, then ask in one short message: show all
three pictures, recommend one, and say why in a sentence.

Recommend **canvas**, unless one of these is true. Then recommend **card**:

- Only one thing is shown, once. There is nothing for a camera to travel between.
- The things are named so fast that a detail gets under about 1.5 seconds.
- The filmed presenter can't be moved into the bottom half (framed too tight, or hands and props in the way).

Recommend **windows** when the script walks through a store fast, the presenter stays full size with clear wall above
their head, and Upnova's real screens are at hand.

Can't show pictures or get an answer? Plan in the recommended style, say so, and offer the other. The yes/no per
line is the same in every style, so switching only changes the last columns.

## Step 2: Plan

Split the script into spoken lines. For each line, ask in this order:

1. **Does it name a thing you could photograph or screenshot?** A cart, a widget, a price, a product, a page.
   Then it can have a graphic of exactly that.
2. **Is the thing only a figure of speech, a feeling, a reaction or a promise?** ("money on the table", "smart
   move", "a reason to buy more".) Talking head.
3. **Is it a list of things you don't have?** ("no popups".) Talking head. Showing it sells the wrong picture.
4. **Is the thing already on screen from the line before?** Stay there, and move to the new detail.
5. **What is the one detail this line is about?** Name the exact words, number or button. That gets the circle.
   If you can't pick one, the shot is too wide or the line doesn't need it.
6. **Flat or slow 3D?** Flat, unless the line is there to impress with a software feature and explains nothing.

Then look at the whole table:

- Are there long talking-head stretches? That is fine. Don't fill them.
- Does a graphic flash by in under a second? Join it with its neighbour or drop it.
- Do the numbers on screen match the spoken ones, and add up (item price + amount left = goal)?
- Which products? If the script names some ("say you sell candles"), use those. Otherwise placeholders.

### Reply with this

```
# Graphics plan: <ad>

**Style:** <Canvas, Card or Windows>
**In short:** <n> of <n> lines get a graphic, in <n> <camera stops or shots>. The rest is the talking head.

| # | Line (word for word) | Names a thing? | On screen | Circle |
|---|---|---|---|---|
| 1 | "..." | No: <why, a few words> | Talking head | |
| 2 | "..." | **Yes: the cart** | <what is shown, flat> | <the exact words or number> on "<spoken word>" |

<windows only: call the Circle column Box, and add a column, Window: big, small, or behind the head>
<canvas only: add a last column, Note, with the handwritten words. Under the table:>
**On the canvas:** <widgets from left to right>
**Camera:** 1. <detail> 2. <detail> ...

**Widgets:** <templates used as they are, templates to change, anything new to build>
**Close calls:** <lines that could go either way, what you chose and why. At most 3>

Want me to build the draft?
```

**Stop here.** Don't build until the editor approves. A question or a comment about the plan is not a yes.

See `references/worked-example.md` for a full plan that went through review, with what was wrong in the
earlier rounds.

## Step 3: Build the draft (after a yes)

1. **Get the banner** from `upnova-text-banner`, if there is one.
2. **Set up the widgets**: `references/kit.md`. Fill in the shop (products, prices, deal, colours) and the wording.
   Change or add a template if the script needs one. Render them whole with `--widgets` and check them first.
3. **Write `film.json`** and render it with the kit. Start from `example/film-canvas.json`,
   `example/film.json` (card) or `example/film-windows.json`. For canvas, render the whole sheet with `--map` first and check the layout.

   ```
   node <this skill's folder>/scripts/kit/render.mjs film.json --stills 2.5,4.1 --out check.jpg
   node <this skill's folder>/scripts/kit/render.mjs film.json --out draft.mp4
   ```

   It warns when a detail is off the middle, a circle or note is cut off, two circles show at once, the pen starts
   before the camera has settled, or a note covers something. In windows style it also warns about a click on something out
   of view, words too small to read, and a face covered for too long. Fix every warning.
   Windows style can use the filmed presenter: cut them out with `scripts/cutout.py` first (`references/kit.md`).
4. **Look at stills** of every shot, every circle, and a few frames inside every zoom or camera move:
   - Is the circle around the exact detail, without crossing its words?
   - Is half a button or a stray link showing at the edge of a zoom? Reframe it.
   - Canvas: can you read every note, and does it add something?
   - Windows: is the cutout clean around hair and hands, with a window behind them?
   - Mute the captions in your head. Is it obvious what to look at?
5. **Send the draft** with a table of time, line and circled detail, so each choice can be checked. Say what
   is a placeholder, that the widgets are drawn in code, and that you checked stills, if you didn't watch it at full speed.

When real footage exists, hand the plan and the widgets to `upnova-reels-video`. Its rules cover the edit, but
some of them differ from the ones above: read `references/reels-video-differences.md` first.

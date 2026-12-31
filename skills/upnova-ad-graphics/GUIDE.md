# Ad graphics: a guide for editors

You paste the script of a talking-head ad. Claude tells you which lines should have a graphic, what to show, and
where the viewer should look. When you say yes, it makes a rough silent video so you can see it before anyone films.

**The idea in one line:** show a graphic only when the script names a thing (a cart, a deal, a price). The rest of
the time, stay on the person.

## How to start

Install the skills once, as the [main page](../../README.md#install) explains. Then tell Claude something like:

> Plan the graphics for this ad: *(paste the script)*

You get, in this order:

1. **A question:** which editing style do you want?
2. **A plan:** a table with every line of the script. Nothing is built yet.
3. **A rough video**, after you say yes.

Claude never changes your script.

## Pick a style

### Canvas (use this one most of the time)

![Canvas style: four frames with handwritten circles and notes](images/style-canvas.jpg)

The top half is one big sheet of grid paper with everything on it. A camera moves from one detail to the next, and a red
pen circles it and writes a short note. It feels like someone explaining on paper.

This is the whole sheet behind the four frames above. The blue boxes show where the camera stops:

![The whole canvas, with seven camera stops](images/canvas-map.jpg)

### Card

![Card style: four frames, one widget at a time](images/style-card.jpg)

One thing on screen at a time, with a red circle and no notes. It is quieter and cuts faster.

**Pick card when** the ad shows only one thing, when the script races from thing to thing, or when the presenter is filmed
too close to fit in the bottom half.

### Windows

![Windows style: four frames with store windows behind and in front of the presenter](images/style-windows.jpg)

The presenter fills the picture. Store windows fly in over them, a big cursor clicks, a dashed red box marks the detail, and the
last window stays on the wall behind their head. It has a soft chime and a few quiet ticks.

**Pick windows when** the ad walks through a store quickly and the presenter is filmed with clear wall above their head.
For the finished ad, have pictures of the real Upnova screens ready: the drawn ones are only for the draft.

## Check the plan

The plan is the cheap moment to change things. Look at:

- **Names a thing?** Do you agree with each yes and no? A long stretch with only the person is fine.
- **Circle.** Is that the exact detail the line is about?
- **Note** (canvas only). Does it add something, in a few words?
- **Close calls.** Claude lists the lines it wasn't sure about.
- **Style.** You can still switch. The lines that get a graphic stay the same.

Reply in your own words: "line 9 should show the banner, not the cart". Say **"yes, build it"** when it's right. A question
doesn't count as a yes, so nothing gets built by accident.

## What you can change

Everything on screen is drawn, not recorded, so all of it can change:

| You want | Say |
| --- | --- |
| Other products | "Use candles: Fig candle 42 dollars, Cedar candle 38 dollars" (send photos if you have them) |
| Another deal | "Buy 2 save 20%, buy 4 save 30%" |
| Prices or currency | "Make it euros" |
| Colors | "Use the brand color #b0413e" |
| Words in a widget | "Call it Summer deal" |
| Notes | "Change *out of sight* to *gone!*" |
| Where to look | "Circle the old price instead" |
| Timing | "Zoom in earlier, on *1 item away*" |
| The style | "Try this in card style", "Try this in windows style" |
| Sounds (windows) | "No sounds", "Only the chime" |

The discounts, totals and "1 more for 10% off" are worked out for you, and the circles and camera find their place again.

These are ready to use, with made-up products: bundle page, cart with a deal bar, cross-sell row, shop page with a banner,
upsell report, and a comment box. Need something else, like a free gift bar? Ask, and Claude adds it.

![The six ready-made widgets](images/widgets.jpg)

## Where it fits

| Step | Skill |
| --- | --- |
| 1. The words of the banner on the first frame | `upnova-text-banner` |
| 2. Which lines get a graphic, and a rough video | `upnova-ad-graphics` (this one) |
| 3. Real footage, captions and the final edit | `upnova-reels-video` |

The grey block figure in the rough video only holds the presenter's place. Windows style can use your filmed clip instead. The captions are rough too.

The reels skill was built from other videos, so a few of its habits differ (it fills quiet parts with footage, for example).
[This list](references/reels-video-differences.md) shows where.

## Common fixes

| Problem | Say |
| --- | --- |
| Too many graphics | "Only show things the script names" |
| I don't know where to look | "One circle on the exact detail" |
| The detail is too small | "Zoom in closer on it" |
| Something is cut off at the edge | "Widen that stop" |
| The camera moves too fast | "Fewer stops, and stay longer on each" |
| A note repeats the caption | "Drop that note" |
| Prices on screen don't match the script | Give the right prices and deal again |
| Claude started building too early | "Stop, plan only" |
| It says something is not installed | "Install all the Upnova video skills" |

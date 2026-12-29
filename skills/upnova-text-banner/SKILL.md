---
name: upnova-text-banner
description: "Work out what the text banner on the very first frame of an Upnova video should say. The banner is the text with a solid background (a coloured or white block) that is already on screen at 0:00. From a script, brief or topic, gives 3 banner options with one recommended: the exact words row by row, the template and the psychology behind it, why it suits this video, the source reel to watch, when the banner leaves, and a preview picture of each. Built from the 9 Idea Bank reels that open with such a banner. Use when the editor asks 'what banner should I put on', 'text banner', 'hook banner', 'banner for this video', 'headline on the first frame', 'what should the red box say', or wants to know why a reel uses its banner. Writes the banner words only, never the spoken lines. For the whole first-frame layout use upnova-hook-engine; for building the edit use upnova-reels-video."
---

# Upnova Text Banner

**Before anything else, update the skills.** Run the update check (silent, cached for 4 hours,
never blocks):

```
<this skill's folder>/scripts/check-update.sh
```

If it prints "New upnova-video-skills version available — updating...", re-read this SKILL.md after
it finishes: the rules below may have changed. If the script is missing or fails, continue with
what's installed.

## What this skill does

The editor has a video and needs the words for the banner on its first frame. Give 3 options, recommend
one, and show a picture of each.

**A banner here means:** text on its own solid background block, fully on screen at 0:00. Captions,
titles with no background, and cards that arrive later are not banners.

**Not this skill:** spoken lines, captions, calls to action. Quote the script, never rewrite it.

## The one idea to remember

**The banner does the job the first spoken line has not done yet.**

A spoken hook takes 2 to 6 seconds to land. The banner lands at 0:00, with the sound off. In the 9 source
reels it does one of three jobs:

| Job | What the first spoken line is like | What the banner adds | Reels |
| --- | --- | --- | --- |
| **Name the payoff** | Starts teaching, jabs, or asks, and never says what you get | What you get | 1, 13, 21 |
| **Say the point early** | Gets to the point, but only after several seconds | The result or claim, now | 10, 15, 22 |
| **Put the viewer in it** | Asks a question or calls someone out | The shortest version, so they answer in their head | 2, 20, 24 |

So start from the script's first line, not from a list of clever headlines.

## Step 1: Read the video

Get the script or brief. Write down:

1. The first spoken line, word for word, and the second it finishes.
2. What the viewer walks away with, in one plain sentence.
3. Real specifics in the script: a count, a deadline, a result, a known name.
4. What can be on screen in the first second: a screenshot, cart, two results, a list, or nothing.

No script and no topic? Ask one short question for it. If only a topic exists, work from that and say
the banner needs a second look once the first line is written.

## Step 2: Pick the job, then the template

Decide which of the three jobs the first line leaves undone. Then read `references/templates.md` and pick
from this table:

| The video... | Template |
| --- | --- |
| teaches your own method or system | T1 Named framework |
| is a set of steps to one outcome, with a time limit | T2 Steps + deadline |
| compares two results from nearly the same thing | T3 Same X, different result |
| gets a wanted result by a route people don't expect | T4 The unexpected way |
| explains a surprising change at a name viewers know | T5 Why [name] is NOT |
| builds up to one answer | T6 Quiz question |
| climbs from bad to good versions of a skill | T7 What level are you |
| speaks to one kind of person about a private problem | T8 Proud but hurting |
| makes an offer or asks for something | No bank template. T8 for who it is for, or a plain line with the result (untested) |

Two could fit? Take the one with the strongest **true** specific. None fits? Write a plain line that does
the missing job, and label it "untested, not from the bank".

## Step 3: Write 3 options

Use at least 2 different templates (a plain untested line counts as one). Rules, with what the source reels do:

- **Short.** 3 to 10 words, usually about 6, on 1 or 2 rows, 3 at most.
- **Not the first line again.** Say what it leaves out. The exception is a question: there, the banner is
  the spoken question cut down.
- **One specific or one twist word.** A count, a deadline, a result, or one word that breaks the
  expectation ("lazy", "not").
- **Plain words** the viewer would use. No jargon they would have to decode.
- **The video pays it off.** If the banner says 5 steps, the video shows 5 steps.
- **Only true facts.** Numbers and names come from the script or from approved claims: $60M+ in upsell
  revenue generated, 600+ Shopify brands. Anything else gets `[PROOF NEEDED: ...]`. Never invent a
  number, a merchant, or a result.
- **No em dashes.** Break rows where the voice would pause.

## Step 4: Set how it looks and when it leaves

The look is Son's house style in `upnova-reels-video` (section 0f). If the two ever differ, that skill wins:

- One solid rounded block, Inter Bold, upright, uppercase, one text row per line, tight. Never italic, even
  though the red source banners are.
- Brand green `#C5EEA8` with ink `#0C110D` text, or a dark block with white text. Ask Son for the colour in
  the plan.
- Centred over the chest, about 1200 to 1440px from the top. With proof on the top half, the speaker is
  smaller and the banner sits at about 1420 to 1670px. Never over the face.
- **Fully there on the very first frame.** No fade, no slide, no typing on. It leaves with a hard cut.
- No captions under it while it shows.

When it leaves:

- **Default:** when the spoken hook ends, about 2 to 6 seconds in.
- **Question (T6):** just before the answer.
- **Level test (T7):** stays through all the levels, leaves before the call to action.

Then plan **what backs it up within about a second**: the board, the two results, the step bar, the profile.
7 of the 9 source reels do this. The two that don't are the plain questions (reels 2 and 24).

## Step 5: Preview every option

The editor picks by looking. Write the options to a file and render them:

```
node <this skill's folder>/scripts/preview/render.mjs banners.json --out banner-previews
```

```json
[{ "id": "b1", "label": "B1", "rows": ["MY 4-PART", "UPSELL FRAMEWORK"], "color": "green", "object": "top" }]
```

`color` is `green`, `dark`, `red` or `white`. Use `"object": "top"` when proof sits on the top half. The
script says if a row is too long: cut words, don't shrink the text. Look at the pictures yourself, then show
`sheet.png` in the reply.

These pictures have real words on them, so they are for people only. Never give them to an image or video
model.

## Step 6: Reply with this

```
# Banner options: <video>

**First spoken line:** "<verbatim>"
**What it leaves out:** <one sentence>

<the preview picture>

### B1 (recommended)
**<ROW 1 / ROW 2>**
- Template: <T number and name>
- Why this video: <what the banner does that the first line does not>
- What it does to the viewer: <the psychology, in one plain sentence>
- Watch: [@creator, reel N](<video link>)
- Backed up by: <what appears within a second, or "nothing, it is a question">
- Leaves at: <second, and on which word>
- Proof: <where each fact comes from, or [PROOF NEEDED: ...]>

### B2 ...
### B3 ...

**Pick:** B1, because <one sentence>.
```

Before sending, check:

1. Cover the captions and mute it. Does the banner alone say why to stay?
2. Read the banner, then the first line. Do they add up, or repeat each other?
3. Could it sit on any other video? Then it is too vague.
4. Is every number and name true and sourced?
5. Does every option have its source video link and its picture?

## If the editor asks why

`references/banner-bank.md` has the 9 source reels: what is on the first frame, what is said under it, how
long it stays, and our reading of why. Keep the two apart when you explain: the bank shows what creators
did. It does not prove the banner caused the views.

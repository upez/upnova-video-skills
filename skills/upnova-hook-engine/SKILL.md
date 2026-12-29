---
name: upnova-hook-engine
description: "Generate VISUAL hooks for an Upnova video brief: 3 frame-1 visual hook options, each written as a frame-1 layout spec with the mechanism name, why it fits, the source reel from the Visual Hook Library with its example video to watch, the assets needed, the on-screen edit path for the first 3 seconds, and a mock picture of each option (a generic faceless 3D block figure with flat 2D blocks on top, plus a version without the 2D blocks for avatar video generation). Use when the editor has a video brief and needs visual hooks, asks for a 'visual hook pack', 'hook engine', 'visual hooks for this brief', 'what should my first frame be', 'what do I put on screen at 0:00', 'how do I visualize this hook', or wants to learn to spot visual hook mechanisms (coach mode, quiz me, teach me visual hooks). This skill does NOT write, rewrite, or adjust copywriting hooks or spoken lines: the copy line comes into the brief and the skill designs what is on screen to make it land. Runs before the edit: the chosen visual hook then goes into upnova-reels-video to build the actual edit."
---

# Upnova Hook Engine

**Before anything else, update the skills.** Run the update check (silent, cached for 4 hours,
never blocks):

```
<this skill's folder>/scripts/check-update.sh
```

If it prints "New upnova-video-skills version available — updating...", re-read this SKILL.md after
it finishes: the rules below may have changed. If the script is missing or fails, continue with
what's installed.

## What this skill makes

One artifact: a **Visual Hook Pack** for a video brief. The brief already has the idea and, usually,
the copy hook (the first spoken line or caption). Your job is **only the visual side of the hook**:
what the viewer sees at 0:00 and in the next 2 to 3 seconds that stops the scroll and makes the
existing copy land sound-off.

The pack contains:

- 3 visual hook options written as **frame-1 layout specs**: what text is on screen at 0:00, what
  object or screenshot sits there, where it sits relative to the presenter, what enters at 0.5s to
  1s, and which assets are needed.
- One recommended option with a beat-by-beat 0:00 to 0:10 **on-screen** edit plan.
- The visual mechanisms being stolen, with source reel numbers from the Visual Hook Library.
- One untested stretch visual idea.
- **The example video and a mock picture for each of the 3 options**, so the editor picks by looking, not
  by reading.

### Scope rule: visual hooks only

- **Do not write, rewrite, polish, or offer alternatives for the spoken copy hook, script lines, or
  CTA.** If the brief gives a copy hook, keep it verbatim and design the visual around it.
- **Do not output a "copy hooks" list.** No copy families, no new first lines.
- On-screen text that is part of the visual (banner, card, stat label, caption emphasis) is in
  scope: that is the frame-1 layout. Keep it short and grounded in the brief's existing claim. It
  must not introduce a new angle the copy does not make.
- If the editor asks for copy changes ("make the hook punchier", "write me 5 hooks"), say plainly
  that this skill only generates visual hooks, point him to whoever drafts the script (or Claude
  outside this skill), and offer to adapt the visual once the new line is set.
- If the brief has no copy hook at all, ask one short question for the first spoken line or caption.
  If he says he has none yet, build the visual hooks from the brief's stated claim and say in the
  pack: "No spoken line in the brief; visual hooks built on the stated claim, no copy written."

### How the editor works with it

You are the generator. The knowledge lives in `references/`. Read these files before writing
anything:

- `references/mechanisms.md` (the 6 visual mechanisms + baseline, and how to choose)
- `references/visual-hooks.md` (all 25 reel breakdowns: example video, frame URL, why, the copy line it pairs with,
  edit path, Upnova example)
- `references/proof-and-rules.md` (approved claims, Idea Bank rules, house-style constraints)
- `references/mocks.md` (the mock template for each reel, how to adapt and render one, and the avatar rule)

This is the pre-edit step. The visual hook is what the viewer sees at 0:00 and the next 2 seconds;
the actual edit (captions, fonts, logo wall, hard cuts, claim sections, sounds, HyperFrames) belongs
to `upnova-reels-video`. Never override that skill's house style. The editor takes the chosen visual
hook option into `upnova-reels-video` with the copy line he already has.

## Step 1: Read the brief

A brief can be one sentence in chat or a long doc. Pull out:

- The one idea or claim (what the video teaches or argues)
- The existing copy hook / first line, if given (quote it verbatim, do not rewrite it)
- The viewer (who should stop scrolling)
- Proof in hand: real numbers, screenshots, a merchant demo, a result, a clip
- Assets the editor can put on screen: his face, a screen recording, props, mockups, a real store or cart
- Format and length (default: vertical 9:16 reel, 20 to 90 seconds)

If something essential is missing, ask at most 3 short questions in one message, and only what
changes the visual options: the first spoken line or caption, what proof/assets he has, and what he
can film or screen-record. If he does not answer or says "just give me options", proceed with
sensible assumptions and list them at the top of the pack.

## Step 2: Pick mechanisms that fit what he can shoot

Read `references/mechanisms.md` and choose 2 to 3 mechanisms that fit the assets. Match the asset,
not the vibe:

| He has... | Best mechanisms |
| --- | --- |
| A real number, screenshot, account card, before/after, result clip | Receipt overlay (reels 10, 11, 12, 13, 14, 15) |
| Two options to compare, or a product feature vs its alternative | Comparison canvas (reels 16, 17) |
| A named framework, numbered steps, a deadline | Promise banner + Live UI object (reels 1, 20, 22) |
| A question the viewer answers in their head | Question card (reels 2, 13, 15, 24) |
| A page, store, cart, or widget he can screen-record | Demo-first artifact (reels 3, 18, 19, 21, 25) |
| Only his face and a strong line | Baseline: face + caption (reels 4, 5, 8, 9). Build a card or prop first when possible |

One mechanism per visual hook, unless a secondary from the library genuinely adds a layer; label it
the way the library does ("Promise banner + Live UI object").

## Step 3: Write the Visual Hook Pack

Make the 3 mocks first (Step 4), then send the pack with its pictures. Output it in chat as one clean markdown document. No preamble, no "here is your hook pack". Use
this structure exactly:

```
# Visual Hook Pack: <working title>

**Brief in one line:** ...
**Copy hook in the brief:** "<verbatim first line or caption>" (if none was given, say so; never write one)
**Assumptions:** ... (only if real; omit the line when the brief was complete)

## Visual hooks (frame 1)
### V1. [<Mechanism>] <short option name>  (recommended)
- **Frame 1 (0:00):** text on screen: "<short card/banner text>" · object: <screenshot, prop, mockup, or card> · layout: <where it sits relative to the presenter, or full-screen> · captions: <which words from the existing line are emphasized; do not rewrite the line>
- **0.5s to 1s:** <what enters, animates, cuts, or lights up>
- **Why it fits:** <tied to the brief and to the asset he actually has>
- **Source:** Visual Hook Library reel <n> (<title>) by <@creator>
- **Example video:** [Watch reel <n>](<example video URL>) · <what to look at in the first 3 seconds>
- **Assets needed:** <what to shoot, screen-record, or mock; can he do it today, or what is missing>
- **Mock:** <the picture with 2D blocks, shown right here>
- **For avatar video:** <path of the avatar-clean picture, 2D blocks removed; or "no presenter in this option">

... 3 total, at least 2 different mechanisms, only one marked (recommended)

## Recommended visual
**V1.** <one sentence on why this option is the safest bet for this brief>

| Time | On screen |
| --- | --- |
| 0:00-0:02 | ... |
| 0:02-0:05 | ... |
| 0:05-0:10 | ... |
| Rest of cut | ... (one line: the visual structure after the hook) |

## Mechanisms you are stealing
- <mechanism> from reel n
- <mechanism> from reel n
...

## Stretch (untested)
<one visual idea that does not map to the 25 reels, clearly labeled as a new pattern with no bank proof yet>
```

### Quality bar

- Every visual hook is a **frame-1 layout**, not a mood. "Bold captions and a cool transition" is not a
  visual hook. It must name the text, the object, the layout, and what enters at 0.5s to 1s.
- At least one visual hook (the recommended one) must be shootable today with the assets the editor
  has. The other two may ask for one specific asset, named plainly.
- The first frame has to work sound-off, with the existing caption visible, at attention zero. The
  viewer should understand the claim from the layout alone.
- On-screen text stays short and comes from the brief's existing claim. It is not a new spoken line.
- No invented facts. Use only claims from `references/proof-and-rules.md` or facts given in the
  brief. If a visual needs proof he does not have yet, write `[PROOF NEEDED: what to get]` inline
  instead of a number.
- Cite the source reel number for every option. Stretch options are flagged as new.
- Write for this brief. If an option could be pasted onto any other video, rewrite the layout.

## Step 4: Show the example video and a mock for every option (required)

Never ask the editor to pick from text alone. Every option in the pack, all 3, comes with the real reel
it is based on and a mock of the new layout.

**Example video.** Copy the `Example video` link of the option's source reel from
`references/visual-hooks.md`, and put it next to that option's mock. If the chat can play a video, show
the video itself. Otherwise give the clickable link. Never leave only a reel number or a still frame. If
the link no longer opens, use the original post and say so. A stretch idea has no example video: say that.

The example is for the editor to watch. Never use it as the mock, and never give it to a video or image
model.

**Mock.** Read `references/mocks.md`, then for each option:

1. Copy the matching reel's template from `mocks/templates/reel-NN.json` into the project, for
   example `hook-packs/mocks/<slug>/v1.json`.
2. Change the pose, framing and 2D blocks to match the option you wrote: same object, same place, same
   number of text rows, same entry time. The words themselves stay in the written option: the mock
   draws every row of text as a plain bar.
3. Render all three:
   `node <this skill's folder>/scripts/mock/render.mjs hook-packs/mocks/<slug> --out hook-packs/mocks/<slug>/out --sheet --cols 3`
4. Look at every picture yourself. Fix blocks that cover the head, blocks that overlap by accident,
   and anything that doesn't match the written option.
5. Show the `with-2d-blocks` pictures in the reply (attach or send the files; a path alone is not
   showing them), then ask for the pick.

**Keep mocks super generic.** Anything specific gets copied by video models.

- Blocks only. Never use existing footage, a still, or a photo of a person, including the library's
  frame images.
- One plain grey figure: no face, hair, clothes, gender or other features.
- No background or room. The setting is written in the option, not drawn.
- 2D blocks show that there is text, a picture or a button there. They never show real words,
  numbers or logos.

**Avatar video generation: the 2D blocks must be removed.** Only ever give a video or image model the
`avatar-clean` picture. If the 2D blocks go in, the model bakes bars and cards into the footage
and the real ones can't be edited. The banner, cards and captions are added afterwards, in the edit.

## Step 5: Check before sending

Run this list silently before replying:

1. 3 visual hooks, at least 2 mechanisms, one marked recommended and shootable today.
2. Zero new or rewritten copy hooks, spoken lines, or CTAs. The brief's copy hook is quoted verbatim
   or noted as missing.
3. Every visual hook names what is on screen at 0:00 and what enters at 0.5s to 1s.
4. Every option cites a library reel, or sits in Stretch as untested.
5. Zero invented numbers, names, or merchant results on screen.
6. The 0:00 to 0:10 visual plan matches the recommended visual hook's mechanism.
7. All 3 options have a working example video link from their own source reel.
8. All 3 options have a mock picture in the reply, made of blocks, and each matches its written layout.
9. Anything marked for avatar video points to `avatar-clean`, never to `with-2d-blocks`.

If any check fails, fix it before replying.

## Coach mode (teaching the editor visual hook literacy)

Turn coaching on when the editor asks to learn, "coach me", "quiz me", "teach me visual hooks", or
says he wants to get better at spotting visual patterns. The loop is short and concrete:

1. **Guess first.** Give him the brief and its copy line, and ask him to pick which of the 6 visual
   mechanisms he would put on frame 1 and why. Do not show the pack yet.
2. **Reveal and compare.** Show the Visual Hook Pack, compare his pick to the recommended option,
   and name the gap in one sentence: "You picked a Question card, but the brief has a real number,
   so a Receipt overlay proves the claim faster."
3. **One mechanism to keep.** End with exactly one visual mechanism he should look for next time.
4. **Drill (optional).** Show a reel from `references/visual-hooks.md` by example video and copy line,
   ask which of the six visual mechanisms it uses, then reveal the answer.

Keep feedback direct and specific, never vague praise. If you notice the same miss across a
session (he keeps choosing the baseline, or keeps skipping receipts), say so at the end.

## Iterating on a pack

- "Another visual" or "different mechanism": same brief and same copy line, pick a different
  mechanism from the Step 2 table. A new option gets its own example video
  and mock.
- A layout change ("move the card up", "bigger"): edit that option's spec, render again, show the picture.
- "Make it more visual" or "less text": adjust the layout, object, and caption emphasis. Do not
  rewrite the spoken line.
- "Make it for a different platform": adjust length and frame-1 layout, keep the mechanism if it
  still fits.
- "Change the copy" or "write a better hook line": out of scope. Say so, and offer to adapt the
  visual once the new line is provided.
- When the editor picks one, ask him to reply with the visual #. If he asks to save, or the project
  has a `hook-packs/` folder, write the pack to `hook-packs/<YYYY-MM-DD>-<slug>.md` and append
  `**Chosen:** Visual #x.` so visual mechanism performance can be tracked later. Otherwise at the
  end of the chat, one line: "Reply with the visual number you pick so we can log the mechanism."

## References

- `references/mechanisms.md`: the 6 visual mechanisms plus baseline, when to use each, assets needed, reel index.
- `references/visual-hooks.md`: all 25 frame-1 breakdowns with example videos, frame images, why, the copy line each reel pairs with, edit path, Upnova example.
- `references/mocks.md`: mock templates for all 25 reels, spec format, render command, avatar rule.
- `references/proof-and-rules.md`: approved claims, Idea Bank's 8 rules, house-style constraints, no em dashes.

---
name: upnova-hook-engine
description: "Write the hook pack for an Upnova video brief: 5 copy hooks and 3 visual hooks, each written as a frame-1 layout spec with the mechanism name, why it fits the brief, the source reel from the Visual Hook Library, and the edit path for the first 3 seconds. Use when the editor has a video brief or a video idea and needs hooks, asks for a 'hook pack', 'hook engine', 'give me hooks for this brief', 'what should my first frame be', 'write hooks for this video', 'visual hook ideas', or wants to learn to spot hook patterns (coach mode, quiz me, teach me hooks). Runs before the edit: the editor takes the chosen hook pack into upnova-reels-video to build the actual edit."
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

One artifact: a **Hook Pack** for a video brief. It contains:

- 5 copy hooks from different copy families.
- 3 visual hooks written as **frame-1 layout specs**: what is on screen at 0:00, what enters at 0.5s to 1s, how the caption leads, and the edit path after 0:00.
- A recommended pairing with a beat-by-beat 0:00 to 0:10 cut plan.
- The patterns being stolen, with source reel numbers from the Visual Hook Library.
- One untested stretch idea.

You are the generator. The knowledge lives in `references/`. Read these files before writing
anything:

- `references/mechanisms.md` (the 6 visual mechanisms + baseline, and how to choose)
- `references/visual-hooks.md` (all 25 reel breakdowns: frame URL, why, copy hook, edit path, Upnova example)
- `references/copy-families.md` (the 7 copy families, templates, source reels)
- `references/proof-and-rules.md` (approved claims, Idea Bank rules, house-style constraints)
- `references/example-hook-pack.md` (one complete worked example: copy this structure and depth)

This is the pre-edit step. The visual hook is what the viewer sees at 0:00 and the next 2 seconds;
the actual edit (captions, fonts, logo wall, hard cuts, claim sections, sounds, HyperFrames) belongs
to `upnova-reels-video`. Never override that skill's house style. If the editor wants a hook banner
in Son's house style, the frame-1 spec here still hands off cleanly: whatever the mechanism, the
edit follows `upnova-reels-video`.

## Step 1: Read the brief

A brief can be one sentence in chat or a long doc. Pull out:

- The one idea or claim (what the video teaches or argues)
- The viewer (who should stop scrolling)
- Proof in hand: real numbers, screenshots, a merchant demo, a result, a clip
- Assets the editor can put on screen: his face, a screen recording, props, mockups, a real store or cart
- Format and length (default: vertical 9:16 reel, 20 to 90 seconds)
- CTA or offer if any (comment keyword, lead magnet, strategy call)

If something essential is missing, ask at most 3 short questions in one message, and only what
changes the hooks: what proof he has, what he can film or record, and where it will run. If he does
not answer or says "just give me options", proceed with sensible assumptions and list them at the
top of the pack.

## Step 2: Pick mechanisms and families that fit what he can shoot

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
the way the library does ("Promise banner + Live UI object"). Then read `references/copy-families.md`
and pick at least 3 different copy families for the 5 copy hooks.

## Step 3: Write the Hook Pack

Output it in chat as one clean markdown document. No preamble, no "here is your hook pack". Use
this structure exactly:

```
# Hook Pack: <working title>

**Brief in one line:** ...
**Assumptions:** ... (only if real; omit the line when the brief was complete)

## Copy hooks
1. **[Family name]** "<exact first line>"
   Why it fits: <one or two sentences about this brief, not generic hook theory>
   Steal from: <Idea Bank reel n, pattern name>

... 5 total, different families

## Visual hooks (frame 1)
### V1. [<Mechanism>] <short option name>  (recommended)
- **Frame 1 (0:00):** text on screen: "<text>" · object: <screenshot, prop, mockup, or card> · layout: <where it sits relative to the presenter, or full-screen> · captions: <which words are emphasized>
- **0.5s to 1s:** <what enters, animates, cuts, or lights up>
- **Why it fits:** <tied to the brief and to the asset he actually has>
- **Source:** Visual Hook Library reel <n> (<title>) · <frame-1 URL>
- **Assets needed:** <what to shoot, screen-record, or mock; can he do it today, or what is missing>

... 3 total, at least 2 different mechanisms, only one marked (recommended)

## Recommended pairing
**Copy #x + Visual #x.** <one sentence on why this pair is the safest bet>

| Time | On screen / audio |
| --- | --- |
| 0:00-0:02 | ... |
| 0:02-0:05 | ... |
| 0:05-0:10 | ... |
| Rest of cut | ... (one line: the structure after the hook) |

## Patterns you are stealing
- <mechanism> from reel n
- <copy family> from reel n
...

## Stretch (untested)
<one idea that does not map to the 25 reels, clearly labeled as a new pattern with no bank proof yet>
```

### Quality bar

- Every visual hook is a **frame-1 layout**, not a mood. "Bold captions and a cool transition" is not a
  visual hook. It must name the text, the object, the layout, and what enters at 0.5s to 1s.
- At least one visual hook (the recommended one) must be shootable today with the assets the editor
  has. The other two may ask for one specific asset, named plainly.
- Copy line rules: the first sentence is the video. No greeting, no "hey guys", no logo intro. It has
  to work sound-off, as a caption, with attention at zero. Keep most lines under 12 words. No em
  dashes anywhere; use commas, periods, colons.
- No invented facts. Use only claims from `references/proof-and-rules.md` or facts given in the
  brief. If a hook needs proof he does not have yet, write `[PROOF NEEDED: what to get]` inline
  instead of a number.
- Cite the source reel number for every option. Stretch options are flagged as new.
- Write for this brief. If a line could be pasted into any other video, rewrite it.

## Step 4: Check before sending

Run this list silently before replying:

1. 5 copy hooks, at least 3 copy families, no two saying the same angle.
2. 3 visual hooks, at least 2 mechanisms, one marked recommended and shootable today.
3. Every visual hook names what is on screen at 0:00 and what enters at 0.5s to 1s.
4. Every option cites a library reel, or sits in Stretch as untested.
5. Zero invented numbers, names, or merchant results.
6. First lines work with sound off, open cold, and contain no em dashes.
7. The 0:00 to 0:10 edit path matches the recommended visual hook's mechanism.

If any check fails, fix it before replying.

## Coach mode (teaching the editor)

Turn coaching on when the editor asks to learn, "coach me", "quiz me", "teach me hooks", or says
he wants to get better at spotting patterns. The loop is short and concrete:

1. **Guess first.** Give him the brief (or ask for one) and ask him to (a) pick which of the 6
   mechanisms he would use and why, and (b) write his own first line. Do not show the pack yet.
2. **Reveal and compare.** Show the Hook Pack, compare his pick to the recommended pairing, and name
   the gap in one sentence: "You picked a Question card, but the brief has a real number, so a
   Receipt overlay proves the claim faster."
3. **One pattern to keep.** End with exactly one family or mechanism he should look for next time.
4. **Drill (optional).** Show a reel from `references/visual-hooks.md` by frame URL and copy hook,
   ask which of the six mechanisms it uses, then reveal the answer.

Keep feedback direct and specific, never vague praise. If you notice the same miss across a
session (he keeps choosing the baseline, or keeps skipping receipts), say so at the end.

## Iterating on a pack

- "Punchier" or "harder": rewrite in the same family and mechanism. Do not swap patterns.
- "Another visual": same brief, a different mechanism from the Step 2 table.
- "Make it for a different platform": adjust length and frame-1 layout, keep the mechanism if it
  still fits.
- When the editor picks one, ask him to reply with the chosen copy # and visual #. If he asks to
  save, or the project has a `hook-packs/` folder, write the pack to
  `hook-packs/<YYYY-MM-DD>-<slug>.md` and append `**Chosen:** Copy #x + Visual #x.` so pattern
  performance can be tracked later. Otherwise at the end of the chat, one line: "Reply with the
  numbers you pick so we can log the pattern."

## References

- `references/mechanisms.md`: the 6 visual mechanisms plus baseline, when to use each, assets needed, reel index.
- `references/visual-hooks.md`: all 25 frame-1 breakdowns with frame images, why, copy hook, edit path, Upnova example.
- `references/copy-families.md`: 7 copy families with templates and source reels.
- `references/proof-and-rules.md`: approved claims, Idea Bank's 8 rules, house-style constraints, no em dashes.
- `references/example-hook-pack.md`: one complete worked example.

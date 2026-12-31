# Upnova video skills

Agent skills for making Upnova ads and Instagram Reels in HyperFrames:

| Skill | What it does |
| --- | --- |
| `upnova-reels-video` | Son's house style for talking-head reels: captions, claims, logo wall, brand B-roll, testimonials, sound, easing. Every rule comes from Son's feedback. |
| `upnova-illustrations` | The library of drop-in animated sections (stat count-ups, charts, checklists, phone feature shots, 3D report, testimonials, reviews...) plus all shared assets and the script that fetches them. |
| `talking-head-prompt` | Prompts for AI talking-head clips on fal (Wan 3.0 Prime). Starts from an approved fal request ID, keeps its settings and fixed blocks, and rewrites the script-bound lines (spoken line, pacing, gestures, face and sound cues) for a new script. Includes the approved golden take. |
| `report-edit` | Run after an editing session to capture the editor's feedback prompts (text and images), group them into goals, and turn what worked into concrete suggestions for improving the edit skill. Writes the report plus a zip to `report-edit/` inside the project. |
| `upnova-hook-engine` | Run before the edit on a video brief. Generates visual hooks only: 3 frame-1 visual hook options, each a frame-1 layout spec with the mechanism, why it fits, the source reel from the Visual Hook Library (25 reels), the assets needed, and the 0:00-0:10 on-screen edit path. Shows the example reel and a block mock of every option (plain 3D block figure plus flat 2D blocks), with a version without the 2D blocks for avatar video generation. Does not write or adjust the copy hook. Also has a coach mode for learning the six visual hook mechanisms. |
| `upnova-ad-graphics` | Plans and makes the graphics in a talking-head ad. Goes through the script line by line: a graphic only when the line names a thing, everything else on the person, one circle on the exact detail. Three editing styles to pick from: canvas (one big sheet, a moving camera, handwritten notes), card (one widget at a time) or windows (store windows in front of and behind the presenter). Builds a draft after the plan is approved, with editable widgets drawn in code. **[Guide for editors](skills/upnova-ad-graphics/GUIDE.md)** |
| `upnova-text-banner` | Works out what the text banner on the very first frame should say. From a script or topic, gives 3 banner options with the wording, the template and psychology behind it, the source reel to watch, when it leaves, and a preview picture. Eight templates from the 9 Idea Bank reels that open with a banner. Writes banner words only, never spoken lines. |

## Install

You need access to the `upez` GitHub org and the GitHub CLI signed in once (`gh auth login`).

```
npx skills add upez/upnova-video-skills
```

Install both skills: the reels skill uses the illustration skill's templates and assets.

## Update

Skills update themselves. Every SKILL.md opens with a "Before anything else, update the skills"
step: the agent runs `scripts/check-update.sh`, which checks the repo's remote HEAD and runs
`npx skills add upez/upnova-video-skills` when it's behind. It's silent when nothing changed,
caches the check for 4 hours, and never blocks work on failure.

To update by hand, run the same command as install:

```
npx skills add upez/upnova-video-skills
```

## Assets

Every font, logo, backdrop, sound, founder video, B-roll clip and phone recording the templates use is
listed in [ASSETS.md](ASSETS.md).

- Small files (fonts, backdrops, Upnova and client logos, sounds) install with the
  `upnova-illustrations` skill.
- Big files (videos, screenshots, original testimonial footage) stay in `media/` here and are downloaded
  only when a project needs them.

The agent copies them into a project with:

```
<skills folder>/upnova-illustrations/scripts/fetch-assets.sh <project-folder> <template-name or assets/path>...
```

It checks the project, then the installed skill, then a local clone of this repo
(`$UPNOVA_VIDEO_SKILLS_REPO` or `~/Projects/upnova/upnova-video-skills`), and finally downloads from
GitHub with your `gh` login (or `GITHUB_TOKEN`).

Apple Garamond (`AppleGaramond*.ttf`) is Apple's font, included for internal Upnova work only. Keep this
repo private and don't ship the font in anything published.

## Changing the skills (Son)

1. Edit `skills/<name>/SKILL.md` or the templates.
2. New asset? Put small files in `skills/upnova-illustrations/assets/<path>` and big ones (videos,
   screenshots) in `media/assets/<path>`, using the same `assets/...` path the template uses. Then run
   `python3 scripts/update-asset-list.py` to refresh `assets.tsv` and `ASSETS.md`.
3. Commit and push. Teammates run `npx skills add upez/upnova-video-skills` again.

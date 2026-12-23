# 3D Explainer Shorts

Name something you touch every day. Claude builds it in 3D, takes it apart & shows how it works.

A Claude Code skill from [The Build Room](https://www.skool.com/the-build-room-3564).

![Four frames from the pen example: the whole pen, the parts, the cut tip & the ink flowing](preview.jpg)

**[Download the zip](https://github.com/leoatfireplace/3d-explainer-shorts/raw/main/download/fireplaceugc-3d-explainer-short.zip)** or **[open the PDF guide](GUIDE.pdf)**

## Install

You need Claude Code & a paid Claude plan, Python 3.9+ and [FFmpeg](https://ffmpeg.org/download.html).

Mac or Linux

```
git clone https://github.com/leoatfireplace/3d-explainer-shorts.git ~/.claude/skills/fireplaceugc-3d-explainer-short
```

Windows (PowerShell)

```
git clone https://github.com/leoatfireplace/3d-explainer-shorts.git "$HOME\.claude\skills\fireplaceugc-3d-explainer-short"
```

No git? Download the zip, unzip it & move the `fireplaceugc-3d-explainer-short` folder into `.claude/skills`.

Then run these one at a time:

```
pip install playwright
```

```
playwright install chromium
```

Restart Claude Code.

## Try it

```
Make a 3D short about how a zip works
```

```
Show me why a pen does not leak, in 30 seconds
```

## Good to know

- Everything is drawn on your computer. No video credits.
- The models are simple shapes, not CAD. Check how the real thing works before you post.
- You record the voice. Leave a short pause between scenes & the cuts follow it.
- Tested on Linux with a stand-in voice track. If something breaks on Windows or Mac, open an issue with the error.
- The fonts & libraries have their own licenses, listed in `LICENSES.txt`.
- Read `SKILL.md` before you install. Do that with any skill, including this one.

## More

- Lessons & help: [The Build Room on Skool](https://www.skool.com/the-build-room-3564)
- Videos: [Leo Gabriel on YouTube](https://www.youtube.com/@leogabrielnow)

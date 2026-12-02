# Press kit one-sheet (public/luchi-beats-press-kit.pdf + .jpg)

One page: logo, headshot, bio, facts, artist quotes, the Worked With list and a row of
four photos from the portrait shoot. No videos (Luchi's call, 2026-11-20; they're on the
Press page instead).
No credits list, on purpose (Luchi asked for none, 2026-11-20).

Rebuild it after changing the text or photo (run from the `web` folder, Bash):

```bash
W="$(pwd)"; T=scripts/press-kit/tmp; mkdir -p $T
node -e "require('sharp')('public/logo.png').trim().resize(900).png().toFile('$T/logo-trim.png')"
NODE_PATH="$W/node_modules" node scripts/press-kit/2-make-pdf.cjs "$W" $T "$W/public/luchi-beats-press-kit.pdf"
```

The bio, quotes, artist list and photo are written inside `2-make-pdf.cjs`.
The same run writes public/luchi-beats-press-kit.jpg in Instagram Story size (1080x1920,
one column, no text under 26px; template `storyHtml` in the script, preview `$T/story.html`).
Keep the story footer above y≈1870 (the script prints where it ends).
`$T/onesheet.png` is a small preview image of the page.

No CSS masks or filters on images in the template: iPhone's PDF viewer draws them wrong
(the headshot broke into black blocks). The header background is baked into one image
(makeHeaderBg). Check a build with MuPDF too, not just Chrome:
`python -c "import pymupdf; pymupdf.open('public/luchi-beats-press-kit.pdf')[0].get_pixmap(dpi=80).save('check.png')"`

// Builds the one-page press kit (Letter) from an HTML template with Playwright's Chromium:
//   - the PDF (outFile)
//   - a JPEG in Instagram Story format (jpgOut, default: outFile with .jpg), 1080x1920, larger text
// Keep the page free of CSS masks/filters on images: iPhone's PDF viewer (and MuPDF) draw them
// wrong (the headshot broke into black blocks). Effects like the headshot's soft fade are baked
// into an image file instead (makeHeaderBg).
// No credits list on the one-sheet (Luchi's call, 2026-11-20): bio, facts, quotes and artists only.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [, , webDir, tmpDir, outFile, jpgArg] = process.argv;
const jpgOut = jpgArg || outFile.replace(/\.pdf$/i, '.jpg');
const file = (p) => 'file:///' + path.resolve(webDir, p).replace(/\\/g, '/');
const artists = ["A Boogie Wit Da Hoodie", "Coi Leray", "Fabolous", "Dave East", "Raekwon", "Conway The Machine", "Joe Budden", "Fetty Wap", "Mysonne", "Mariah Lynn", "Albeal", "Arlene Mc", "Harrd Luck", "Max Santos", "Nyah Lee", "Oskama Esteban", "Tempo"];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@page { size: Letter; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 8.5in; height: 11in; background: #0a0908; color: #fff; font-family: "Segoe UI", Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; overflow: hidden; position: relative; }
.frame { position: absolute; inset: 0.22in; border: 1.5px solid rgba(201,168,76,0.7); border-radius: 6px; }
.top { position: relative; height: 3.55in; overflow: hidden; }
.top img.headbg { position: absolute; left: 0; top: 0; width: 8.5in; height: 3.55in; display: block; }
.brand { position: absolute; left: 0.55in; top: 0.75in; width: 3.7in; }
.brand img { width: 100%; }
.role { margin-top: 0.18in; text-align: center; font-weight: 800; letter-spacing: 0.28em; font-size: 11pt; color: #E5C76B; }
.place { margin-top: 0.04in; text-align: center; font-weight: 700; letter-spacing: 0.34em; font-size: 8.5pt; color: rgba(255,255,255,0.65); }
.label { font-size: 7.5pt; font-weight: 800; letter-spacing: 0.3em; color: #C9A84C; text-transform: uppercase; margin-bottom: 0.08in; }
.body { padding: 0.15in 0.55in 0; display: grid; grid-template-columns: 1fr 1fr; gap: 0.4in; }
.bio { font-size: 9.6pt; line-height: 1.55; color: rgba(255,255,255,0.88); }
.facts { margin-top: 0.14in; font-size: 8.4pt; line-height: 1.7; color: rgba(255,255,255,0.8); }
.facts div { display: flex; }
.facts b { color: #E5C76B; font-weight: 800; letter-spacing: 0.12em; font-size: 7pt; flex: none; width: 0.85in; }
.deal { margin-top: 0.12in; }
.deal p { font-size: 8.3pt; line-height: 1.5; font-weight: 600; color: rgba(255,255,255,0.88); }
.quote { margin-bottom: 0.14in; padding: 0.12in 0.14in; border-left: 2px solid #C9A84C; background: rgba(255,255,255,0.03); font-size: 8.6pt; line-height: 1.5; font-style: italic; color: rgba(255,255,255,0.85); }
.quote span { display: block; margin-top: 0.05in; font-style: normal; font-weight: 800; font-size: 7pt; letter-spacing: 0.24em; color: #C9A84C; }
.artists { margin: 0.22in 0.55in 0; padding-top: 0.14in; border-top: 1px solid rgba(201,168,76,0.3); }
.artists p { font-size: 9.2pt; font-weight: 700; line-height: 1.65; }
.artists i { color: #C9A84C; font-style: normal; }
.strip { margin: 0.28in 0.55in 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.12in; }
.strip img { width: 100%; height: 1.75in; object-fit: cover; object-position: 50% 35%; border-radius: 3px; display: block; }
.foot { position: absolute; left: 0.55in; right: 0.55in; bottom: 0.45in; display: flex; justify-content: space-between; align-items: flex-end; font-size: 8.4pt; color: rgba(255,255,255,0.75); }
.foot b { color: #E5C76B; }
.cta { padding: 0.07in 0.16in; border-radius: 4px; background: linear-gradient(90deg,#A8892E,#C9A84C,#E5C76B); color: #000; font-weight: 800; letter-spacing: 0.08em; }
</style></head><body>
<div class="frame"></div>
<div class="top">
  <img class="headbg" src="${'file:///' + path.resolve(tmpDir, 'header-bg.jpg').split(path.sep).join('/')}">
  <div class="brand"><img src="${'file:///' + path.resolve(tmpDir, 'logo-trim.png').split(path.sep).join('/')}"><div class="role">PRODUCER · ENGINEER</div><div class="place">PATERSON, NJ</div></div>
</div>
<div class="body">
  <div>
    <div class="label">Bio</div>
    <p class="bio">Luchi Beats is a producer and engineer out of Paterson, New Jersey. Over the years he has produced, recorded and mixed records for some of the most respected names in the culture, from street anthems to soulful, layered productions. Artists know him as a one-stop shop: the beat, the vocal session and the mix, all with the same focus.</p>
    <div class="facts">
      <div><b>DOES</b>Production · Recording · Mixing &amp; Mastering</div>
      <div><b>GENRES</b>Hip-Hop · Latin Hip-Hop · Reggaeton · Trap · R&amp;B · Afrobeats</div>
      <div><b>LIVE</b>Luchi Beats Live on YouTube</div>
    </div>
  </div>
  <div>
    <div class="label">What Artists Say</div>
    <div class="quote">“Luchi is one of the best engineers I have ever worked with… a master of sound, and the producer/engineer you need in your corner.”<span>— CALM KING CAUSEY</span></div>
    <div class="quote">“Luchi is a one-stop shop for everything music related… I have never been disappointed on anything we’ve created.”<span>— MACH CITY</span></div>
    <div class="deal"><div class="label">Open To</div><p>Production Deals · Placements · A&amp;R</p></div>
    <div class="deal"><div class="label">Business</div><p>Luchi Beats LLC · BMI-registered · Split sheets on every session</p></div>
  </div>
</div>
<div class="artists"><div class="label">Worked With</div><p>${artists.map(esc).join(' <i>·</i> ')}</p></div>
<div class="strip">${['bw-hand-face', 'red-profile', 'bw-hand-mouth', 'crimson-half'].map((n) => `<img src="${file(`public/luchi/press/luchi-beats-${n}.jpg`)}">`).join('')}</div>
<div class="foot">
  <div><b>luchibeats.com</b> &nbsp;·&nbsp; IG @luchi_beats &nbsp;·&nbsp; YouTube @LuchiBeats</div>
  <div class="cta">BOOKING: LUCHIBEATS.COM/CONTACT</div>
</div>
</body></html>`;

// JPEG for Instagram Stories: 1080 x 1920 (9:16), one column, phone-sized text (nothing under
// 26px). Top ~170px and bottom ~200px stay free of text: Instagram draws its bars there.
const storyHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 1080px; height: 1920px; background: #0a0908; color: #fff; font-family: "Segoe UI", Arial, sans-serif; overflow: hidden; position: relative; }
.frame { position: absolute; inset: 22px; border: 2px solid rgba(201,168,76,0.7); border-radius: 10px; z-index: 2; pointer-events: none; }
.top { position: relative; height: 520px; }
.glow { position: absolute; left: -160px; top: 60px; width: 760px; height: 560px; background: radial-gradient(ellipse at center, rgba(201,150,60,0.25), transparent 65%); }
.photo { position: absolute; right: 0; top: 0; width: 540px; height: 520px; object-fit: cover; object-position: 50% 28%;
  -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 38%), linear-gradient(to bottom, #000 72%, transparent 100%); -webkit-mask-composite: source-in; filter: brightness(0.9); }
.brand { position: absolute; left: 60px; top: 130px; width: 470px; }
.brand img { width: 100%; display: block; }
.role { margin-top: 14px; text-align: center; white-space: nowrap; font-weight: 800; letter-spacing: 0.16em; font-size: 31px; color: #E5C76B; }
.place { margin-top: 4px; text-align: center; font-weight: 700; letter-spacing: 0.3em; font-size: 26px; color: rgba(255,255,255,0.75); }
.sec { margin: 0 64px; }
.label { font-size: 26px; font-weight: 800; letter-spacing: 0.24em; color: #D4B25A; text-transform: uppercase; margin-bottom: 10px; }
.bio { font-size: 28px; line-height: 1.36; color: rgba(255,255,255,0.93); }
.facts { margin-top: 14px; font-size: 26px; line-height: 1.38; color: rgba(255,255,255,0.9); }
.facts div { display: flex; margin-bottom: 4px; }
.facts b { color: #E5C76B; font-weight: 800; letter-spacing: 0.1em; font-size: 26px; flex: none; width: 150px; }
.quote { margin-top: 12px; padding: 12px 20px; border-left: 4px solid #C9A84C; background: rgba(255,255,255,0.05); font-size: 26px; line-height: 1.34; font-style: italic; color: rgba(255,255,255,0.93); }
.quote span { display: block; margin-top: 6px; font-style: normal; font-weight: 800; font-size: 26px; letter-spacing: 0.18em; color: #D4B25A; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; }
.two p { font-size: 26px; line-height: 1.38; font-weight: 600; color: rgba(255,255,255,0.93); }
.artists p { font-size: 26px; font-weight: 700; line-height: 1.36; }
.artists i { color: #C9A84C; font-style: normal; }
.strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.strip img { width: 100%; height: 140px; object-fit: cover; object-position: 50% 35%; border-radius: 6px; display: block; }
.foot { text-align: center; }
.cta { display: inline-block; padding: 10px 30px; border-radius: 8px; background: linear-gradient(90deg,#A8892E,#C9A84C,#E5C76B); color: #000; font-weight: 800; font-size: 28px; letter-spacing: 0.08em; }
.links { margin-top: 10px; font-size: 26px; color: rgba(255,255,255,0.88); }
.links b { color: #E5C76B; }
.gap { height: 20px; }
.rule { margin: 0 64px; border-top: 1px solid rgba(201,168,76,0.35); }
</style></head><body>
<div class="frame"></div>
<div class="top">
  <div class="glow"></div>
  <img class="photo" src="${file('public/luchi/press/luchi-beats-red-low-angle.jpg')}">
  <div class="brand"><img src="${'file:///' + path.resolve(tmpDir, 'logo-trim.png').split(path.sep).join('/')}"><div class="role">PRODUCER · ENGINEER</div><div class="place">PATERSON, NJ</div></div>
</div>
<div class="sec"><div class="label">Bio</div>
  <p class="bio">Luchi Beats is a producer and engineer out of Paterson, New Jersey. Over the years he has produced, recorded and mixed records for some of the most respected names in the culture, from street anthems to soulful, layered productions. Artists know him as a one-stop shop: the beat, the vocal session and the mix, all with the same focus.</p>
  <div class="facts">
    <div><b>DOES</b><span>Production · Recording · Mixing &amp; Mastering</span></div>
    <div><b>GENRES</b><span>Hip-Hop · Latin Hip-Hop · Reggaeton · Trap · R&amp;B · Afrobeats</span></div>
    <div><b>LIVE</b><span>Luchi Beats Live on YouTube</span></div>
  </div>
</div>
<div class="gap"></div>
<div class="sec"><div class="label">What Artists Say</div>
  <div class="quote">“Luchi is one of the best engineers I have ever worked with… a master of sound, and the producer/engineer you need in your corner.”<span>— CALM KING CAUSEY</span></div>
  <div class="quote">“Luchi is a one-stop shop for everything music related… I have never been disappointed on anything we’ve created.”<span>— MACH CITY</span></div>
</div>
<div class="gap"></div>
<div class="sec two">
  <div><div class="label">Open To</div><p>Production Deals · Placements · A&amp;R</p></div>
  <div><div class="label">Business</div><p>Luchi Beats LLC · BMI-registered · Split sheets on every session</p></div>
</div>
<div class="gap"></div>
<div class="sec artists"><div class="label">Worked With</div><p>${artists.map(esc).join(' <i>·</i> ')}</p></div>
<div class="gap"></div>
<div class="sec strip">${['bw-hand-face', 'red-profile', 'bw-hand-mouth', 'crimson-half'].map((n) => `<img src="${file(`public/luchi/press/luchi-beats-${n}.jpg`)}">`).join('')}</div>
<div class="gap"></div>
<div class="sec foot" id="foot"><div class="cta">BOOKING: LUCHIBEATS.COM/CONTACT</div>
  <div class="links"><b>luchibeats.com</b> &nbsp;·&nbsp; IG @luchi_beats &nbsp;·&nbsp; YouTube @LuchiBeats</div></div>
</body></html>`;

// The header's background (page colour, gold glow behind the logo, the frame line and the
// headshot fading into the page) is drawn by Chromium once and saved as one plain 300 dpi JPEG,
// so every PDF viewer shows it exactly like Chrome. The logo and text go on top as normal.
const headerBgHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 8.5in; height: 3.55in; background: #0a0908; overflow: hidden; position: relative; }
.frame { position: absolute; left: 0.22in; right: 0.22in; top: 0.22in; height: 11in; border: 1.5px solid rgba(201,168,76,0.7); border-radius: 6px; }
.glow { position: absolute; left: -1in; top: 0.4in; width: 5.5in; height: 3.6in; background: radial-gradient(ellipse at center, rgba(201,150,60,0.22), transparent 65%); }
.photo { position: absolute; right: 0; top: 0; width: 3.7in; height: 3.55in; object-fit: cover; object-position: 50% 28%;
  -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 35%), linear-gradient(to bottom, #000 80%, transparent 100%); -webkit-mask-composite: source-in; filter: brightness(0.88); }
</style></head><body>
<div class="frame"></div><div class="glow"></div>
<img class="photo" src="${file('public/luchi/press/luchi-beats-red-low-angle.jpg')}">
</body></html>`;

async function makeHeaderBg(browser) {
  const htmlPath = path.resolve(tmpDir, 'header-bg.html');
  fs.writeFileSync(htmlPath, headerBgHtml);
  const pg = await browser.newPage({ viewport: { width: 816, height: 341 }, deviceScaleFactor: 3.125 });
  await pg.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'load' });
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.resolve(tmpDir, 'header-bg.jpg'), type: 'jpeg', quality: 92 });
  await pg.close();
}

(async () => {
  const htmlPath = path.resolve(tmpDir, 'onesheet.html');
  fs.writeFileSync(htmlPath, html);
  const b = await chromium.launch();
  await makeHeaderBg(b);
  const p = await b.newPage();
  await p.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'load' });
  await p.waitForTimeout(500);
  await p.pdf({ path: outFile, format: 'Letter', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 }, pageRanges: '1' });
  await p.setViewportSize({ width: 816, height: 1056 });
  await p.screenshot({ path: path.resolve(tmpDir, 'onesheet.png') });
  // JPEG: Instagram Story size, 1080 x 1920 (rendered at 2x, then scaled down for clean text)
  const storyPath = path.resolve(tmpDir, 'story.html');
  fs.writeFileSync(storyPath, storyHtml);
  const hi = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
  await hi.goto('file:///' + storyPath.replace(/\\/g, '/'), { waitUntil: 'load' });
  await hi.waitForTimeout(500);
  const footBottom = await hi.evaluate(() => document.getElementById('foot').getBoundingClientRect().bottom);
  console.log('story footer ends at y =', Math.round(footBottom), '(keep under ~1720)');
  const big = await hi.screenshot({ type: 'png' });
  await require('sharp')(big).resize(1080, 1920).jpeg({ quality: 93, chromaSubsampling: '4:4:4' }).toFile(jpgOut);
  await b.close();
  console.log('pdf written', fs.statSync(outFile).size, '| jpg written', fs.statSync(jpgOut).size);
})();

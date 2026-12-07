// Renders transparent 1080x1920 PNG text overlays for the Reel.
const { chromium } = require('playwright');
const OUT = process.argv[2];
const css = `
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;background:transparent;font-family:'Inter','Noto Color Emoji',sans-serif;color:#fff}
.wrap{position:absolute;left:0;right:0;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 70px}
.big{font-weight:800;font-size:74px;line-height:1.12;letter-spacing:-1px;text-shadow:0 4px 24px rgba(0,0,0,.55),0 2px 4px rgba(0,0,0,.4)}
.mid{font-weight:700;font-size:52px;line-height:1.2;text-shadow:0 3px 18px rgba(0,0,0,.55),0 2px 4px rgba(0,0,0,.4)}
.sub{font-weight:600;font-size:38px;line-height:1.3;margin-top:18px;text-shadow:0 2px 14px rgba(0,0,0,.6),0 1px 3px rgba(0,0,0,.5)}
.pill{display:inline-block;background:rgba(255,250,242,.94);color:#3a2a1c;font-weight:800;font-size:50px;padding:20px 40px;border-radius:999px;box-shadow:0 8px 30px rgba(0,0,0,.25)}
.pillsm{display:inline-block;background:rgba(255,250,242,.92);color:#3a2a1c;font-weight:700;font-size:38px;padding:16px 32px;border-radius:999px;margin-top:18px;box-shadow:0 6px 24px rgba(0,0,0,.2)}
.card{background:rgba(255,250,242,.95);color:#3a2a1c;border-radius:44px;padding:56px 56px;box-shadow:0 12px 40px rgba(0,0,0,.3);width:900px}
.card h1{font-size:64px;font-weight:800;letter-spacing:-1px}
.card p{font-size:38px;font-weight:600;line-height:1.4;margin-top:14px}
.card .tag{margin-top:30px;font-size:42px;font-weight:800;color:#e0603a}
.scrim{position:absolute;left:0;right:0;top:0;height:1050px;background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.30) 55%,rgba(0,0,0,0))}
.dim{position:absolute;inset:0;background:rgba(0,0,0,.28)}
.nw{white-space:nowrap}
.accent{color:#ffd76a}
.num{font-weight:900;font-size:190px;line-height:1;letter-spacing:-4px;color:#ffd76a;text-shadow:0 6px 30px rgba(0,0,0,.5)}
`;
const T = {
 hook:   `<div class="scrim"></div><div class="wrap" style="top:260px"><div class="big"><span class="nw">Family clubhouse</span><br><span class="nw">dekat PJ yang ramai</span><br><span class="nw">tak tahu 🤫</span></div></div>`,
 loc:    `<div class="wrap" style="top:300px"><div class="pill">📍 MyToday</div><div class="pillsm">Level 3, Atria Shopping Gallery, PJ</div></div>`,
 tease:  `<div class="scrim"></div><div class="wrap" style="top:300px"><div class="mid">Tengok sampai habis untuk<br><span class="accent">1,000 Welcome Points</span> 👀</div></div>`,
 play:   `<div class="wrap" style="top:300px"><div class="pill">🛝 Indoor Playground</div></div>`,
 tramp:  `<div class="wrap" style="top:300px"><div class="pill">🤸 Ball pit + trampoline</div></div>`,
 lego:   `<div class="wrap" style="top:300px"><div class="pill">🧱 LEGO Room</div></div>`,
 art:    `<div class="wrap" style="top:300px"><div class="pill">🎨 Art Class</div></div>`,
 master: `<div class="scrim"></div><div class="wrap" style="top:300px"><div class="mid">Masterpiece dia 🥹</div></div>`,
 bake:   `<div class="wrap" style="top:300px"><div class="pill">🍪 Baking Studio</div><div class="pillsm">Next time bila dia dah besar sikit!</div></div>`,
 movie:  `<div class="wrap" style="top:300px"><div class="pill">🎬 Kids Theatre</div></div>`,
 popcorn:`<div class="wrap" style="top:300px"><div class="pill">+ popcorn 🍿</div></div>`,
 drink:  `<div class="wrap" style="top:300px"><div class="pill">🥤 Minum dulu!</div></div>`,
 consult:`<div class="scrim"></div><div class="wrap" style="top:260px"><div class="mid">Sesi <span class="accent">Family Financial Planning<br>& Protection Consultation</span></div><div class="pillsm">1-to-1 · 45 minit · PERCUMA</div></div>`,
 pts_lbl:`<div class="scrim"></div><div class="wrap" style="top:560px"><div class="mid">Welcome Points 🎁</div><div class="sub">Untuk keluarga yang pertama kali datang,<br>selepas selesai konsultasi 45 minit</div></div>`,
 redeem: `<div class="scrim"></div><div class="wrap" style="top:300px"><div class="mid">Tebus untuk aktiviti<br>& fasiliti di MyToday ✨</div></div>`,
 sorted: `<div class="scrim"></div><div class="wrap" style="top:300px"><div class="big">Weekend sorted 💛</div></div>`,
 end:    `<div class="dim"></div><div class="wrap" style="top:430px"><div class="card"><h1>📍 MyToday</h1><p>Level 3, Atria Shopping Gallery<br>Damansara Jaya, PJ</p><p>🕙 Buka setiap hari, 10 pagi<br>📲 Download MyToday Family app</p><div class="tag">@mytodayofficial · #MyToday</div></div><div class="mid" style="margin-top:50px">Bawa family korang! Save & share 👇</div></div>`,
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const shot = async (name, body) => {
    await p.setContent(`<html><head><style>${css}</style></head><body>${body}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${OUT}/${name}.png`, omitBackground: true });
  };
  for (const [k, v] of Object.entries(T)) await shot(k, v);
  // counter 0 -> 1,000 with ease-out, 30 frames (1.0s)
  for (let i = 0; i <= 30; i++) {
    const v = Math.round(1000 * (1 - Math.pow(1 - i / 30, 3)));
    await shot(`cnt_${String(i).padStart(2, '0')}`, `<div class="wrap" style="top:340px"><div class="num">${v.toLocaleString('en-US')}</div></div>`);
  }
  await b.close();
})();

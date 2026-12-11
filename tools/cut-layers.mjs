// Cuts one real burger photo into 8 layers for the scroll story.
//   node tools/cut-layers.mjs <photo.png> <cutout-mask.png> [preview.png]
// photo: upscaled crop, 3104 x 1960. mask: same framing, background removed (any size).
// The lines below were traced by hand along the edge between two ingredients, in photo pixels.
import puppeteer from 'puppeteer-core';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const L = -60, R = 3200; // just outside the picture
const bunLettuce = [[L, 560], [472, 566], [547, 545], [588, 526], [613, 506], [642, 517], [663, 549], [692, 578], [717, 576], [747, 611], [759, 648], [788, 641], [822, 640], [860, 655], [1000, 648], [1017, 640], [1013, 592], [1072, 549], [1138, 536], [1188, 566], [1263, 570], [1313, 545], [1363, 542], [1385, 583], [1497, 603], [1580, 588], [1617, 583], [1700, 592], [1783, 611], [1900, 611], [1967, 587], [1983, 558], [2017, 554], [2042, 583], [2050, 612], [2117, 653], [2183, 621], [2250, 612], [2283, 633], [2308, 670], [2392, 691], [2458, 678], [2492, 645], [2508, 586], [2533, 580], [R, 500]];
const lettuceBottom = [[L, 1250], [397, 1180], [436, 1160], [424, 1068], [447, 1036], [497, 995], [580, 957], [697, 932], [797, 916], [897, 899], [997, 882], [1080, 867], [1205, 866], [1280, 870], [1347, 883], [1397, 901], [1440, 892], [1468, 905], [1422, 975], [1425, 985], [1480, 930], [1580, 909], [1700, 906], [1825, 909], [1937, 924], [1925, 850], [1908, 806], [1867, 800], [1832, 772], [1883, 759], [2000, 755], [2108, 763], [2129, 800], [2158, 850], [2208, 880], [2267, 872], [2308, 834], [2321, 808], [2367, 813], [2425, 834], [2442, 858], [2425, 908], [2462, 938], [2508, 909], [2533, 884], [2575, 892], [2604, 925], [2612, 980], [2650, 1001], [2700, 984], [2733, 1034], [2775, 1087], [2800, 1117], [2821, 1156], [2860, 1180], [R, 1180]];
// front pieces, each drawn as its own outline
const onionL = [[480, 1330], [517, 1254], [505, 1200], [505, 1142], [547, 1120], [613, 1096], [713, 1087], [805, 1083], [913, 1077], [997, 1067], [1080, 1046], [1140, 1046], [1105, 1119], [997, 1142], [897, 1158], [797, 1187], [697, 1200], [613, 1229], [584, 1250], [588, 1306], [547, 1330]];
const onionC = [[1370, 950], [1413, 945], [1425, 984], [1480, 929], [1580, 908], [1700, 905], [1825, 908], [1937, 923], [2033, 932], [2117, 946], [2200, 962], [2292, 992], [2283, 1083], [2271, 1112], [2183, 1084], [2100, 1072], [1983, 1072], [1850, 1080], [1742, 1088], [1617, 1088], [1533, 1084], [1438, 1084], [1434, 1050], [1413, 1012], [1380, 993]];
const onionR = [[2537, 1087], [2617, 1082], [2733, 1086], [2775, 1088], [2800, 1117], [2821, 1156], [2880, 1200], [2830, 1260], [2725, 1275], [2717, 1246], [2675, 1225], [2600, 1212], [2537, 1187], [2548, 1142]];
const pickles = [[584, 1250], [613, 1229], [697, 1200], [797, 1187], [897, 1158], [997, 1142], [1105, 1119], [1170, 1105], [1245, 1112], [1234, 1075], [1247, 1033], [1297, 1001], [1355, 992], [1413, 1012], [1434, 1050], [1438, 1084], [1533, 1084], [1617, 1088], [1742, 1088], [1850, 1080], [1983, 1072], [2100, 1072], [2183, 1084], [2271, 1112], [2283, 1083], [2294, 980], [2342, 975], [2433, 1004], [2508, 1050], [2537, 1087], [2548, 1142], [2537, 1187], [2600, 1212], [2675, 1225], [2717, 1246], [2725, 1275], [2800, 1300], [2780, 1440], [2690, 1440], [2675, 1400], [2642, 1362], [2592, 1367], [2558, 1325], [2504, 1300], [2487, 1283], [2450, 1250], [2392, 1233], [2333, 1204], [2275, 1198], [2208, 1212], [2167, 1235], [2067, 1236], [1987, 1226], [1975, 1201], [1825, 1212], [1733, 1225], [1650, 1233], [1533, 1238], [1497, 1226], [1413, 1205], [1380, 1208], [1301, 1211], [1263, 1213], [1197, 1230], [1147, 1254], [1055, 1254], [1022, 1283], [947, 1287], [880, 1312], [813, 1317], [788, 1346], [705, 1346], [676, 1354], [655, 1364], [613, 1335], [588, 1300]];
const cheeseBottom = [[640, 1350], [663, 1364], [697, 1402], [730, 1448], [780, 1468], [830, 1447], [897, 1409], [980, 1363], [1072, 1313], [1155, 1293], [1247, 1280], [1330, 1276], [1430, 1288], [1497, 1276], [1617, 1272], [1725, 1274], [1825, 1276], [1917, 1283], [2017, 1284], [2100, 1301], [2183, 1330], [2250, 1368], [2317, 1409], [2371, 1428], [2400, 1376], [2437, 1292], [2483, 1288], [2500, 1298]];
const pattyBase = [[L, 1640], [533, 1588], [600, 1607], [750, 1602], [900, 1588], [1100, 1574], [1330, 1562], [1450, 1559], [1650, 1567], [1867, 1571], [2033, 1571], [2200, 1564], [2367, 1571], [2500, 1583], [2600, 1584], [R, 1600]];
const top = [[R, -50], [L, -50]], bottom = [[R, 2050], [L, 2050]];
const rev = (a) => [...a].reverse();

const LAYERS = {
  crown: { add: [[...bunLettuce, ...top]] },
  lettuce: { add: [[...bunLettuce, ...rev(lettuceBottom)]] },
  tomato: { add: [[...lettuceBottom, [R, 1300], [L, 1330]]], cut: [onionL, onionC, onionR, pickles, [[L, 1262], [520, 1262], [1200, 1250], [2600, 1200], [R, 1150], [R, 1500], [L, 1500]]] },
  onions: { add: [onionL, onionC, onionR] },
  pickles: { add: [pickles] },
  cheese: { add: [[[640, 1350], [650, 1200], [1300, 1150], [2300, 1150], [2500, 1298], ...rev(cheeseBottom)]], cut: [pickles] },
  patty: { add: [[[L, 1270], [560, 1270], [640, 1350], ...cheeseBottom, [R, 1290], ...rev(pattyBase)]], cut: [pickles, onionL] },
  base: { add: [[...pattyBase, ...bottom]] },
};
const SOLID = [[2300, 850], [2560, 930], [2720, 1060], [2780, 1110], [2700, 1200], [2300, 1200]]; // the cutout tool left a hole here

const [photo, mask, preview] = process.argv.slice(2);
const url = (f) => 'data:image/png;base64,' + readFileSync(f).toString('base64');
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000 });
const p = await b.newPage();
p.on('pageerror', (e) => console.log(e.message));
const out = await p.evaluate(async (photo, mask, LAYERS, SOLID, bunLettuce, cheeseBottom) => {
  const W = 3104, H = 1960, S = 0.5;
  const load = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };
  const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
  const path = (g, pts) => { // smooth closed curve through the traced points
    const n = pts.length, mid = (a, c) => [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; const m0 = mid(pts[n - 1], pts[0]);
    g.beginPath(); g.moveTo(...m0); for (let i = 0; i < n; i++) g.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n])); g.closePath();
  };
  const ph = await load(photo), mk0 = await load(mask);
  // tidy cutout edge: shrink it a touch so no red background shows
  const [mc, mg] = mk(); mg.imageSmoothingQuality = 'high'; mg.drawImage(mk0, 0, 0, W, H); mg.fillStyle = '#000'; path(mg, SOLID); mg.fill();
  const md = mg.getImageData(0, 0, W, H); for (let i = 3; i < md.data.length; i += 4) md.data[i] = Math.max(0, Math.min(255, (md.data[i] - 120) * 2.3)); mg.putImageData(md, 0, 0);
  // Parts that were hidden behind a neighbour are completed with more of the same photo,
  // so every layer still looks whole once the burger opens up.
  const snap = (c) => { const [k, kg] = mk(); kg.drawImage(c, 0, 0); return k; };
  const clip = (c, pts) => { const [k, kg] = mk(); kg.filter = 'blur(1.5px)'; path(kg, pts); kg.fill(); kg.filter = 'none'; kg.globalCompositeOperation = 'source-in'; kg.drawImage(c, 0, 0); return k; };
  const fill = (g, pts, dx, dy, feather = 10) => { const [k, kg] = mk(); kg.filter = `blur(${feather}px)`; path(kg, pts); kg.fill(); kg.filter = 'none'; kg.globalCompositeOperation = 'source-in'; kg.drawImage(ph, -dx, -dy); g.drawImage(k, 0, 0); };
  const erase = (g, pts, w) => { g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(4px)'; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach((q) => g.lineTo(...q)); g.stroke(); g.filter = 'none'; g.globalCompositeOperation = 'source-over'; };
  const put = (g, c, { dx = 0, dy = 0, flip = 0, dim = 1 }) => { g.save(); g.filter = `brightness(${dim})`; if (flip) { g.translate(flip, dy); g.scale(-1, 1); } else g.translate(dx, dy); g.drawImage(c, 0, 0); g.restore(); };
  const complete = (name, m, g) => {
    if (name === 'crown') {
      erase(g, bunLettuce.slice(13, -2), 26);
      const own = snap(m); g.clearRect(0, 0, W, H);
      fill(g, [[900, 470], [1400, 440], [2440, 520], [2440, 684], [2330, 694], [2000, 682], [1500, 676], [1000, 662], [900, 655]], 0, -125, 5);
      const sh = g.createLinearGradient(0, 560, 0, 690); sh.addColorStop(0, 'rgba(50,16,4,0)'); sh.addColorStop(1, 'rgba(40,12,3,.72)');
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.drawImage(own, 0, 0);
    }
    if (name === 'lettuce') { const own = snap(m), back = snap(m), bg = back.getContext('2d'); bg.clearRect(1755, 740, 190, 240); bg.clearRect(600, 830, 200, 140); bg.clearRect(2120, 700, 210, 200);
      g.clearRect(0, 0, W, H); put(g, back, { flip: 3090, dy: 46, dim: 0.72 }); g.drawImage(own, 0, 0); }
    if (name === 'tomato') {
      const T = clip(m, [[380, 1000], [697, 890], [1205, 820], [1290, 850], [1305, 930], [1270, 1012], [1200, 1042], [997, 1068], [713, 1088], [560, 1124], [490, 1140], [446, 1112], [432, 1060], [440, 1030]]);
      g.clearRect(0, 0, W, H); put(g, T, { dx: 690, dy: -34, dim: 0.8 }); g.drawImage(T, 0, 0); put(g, T, { flip: 3240, dy: 4 });
    }
    if (name === 'onions') {
      const O = clip(m, [[1436, 1084], [1438, 1000], [1480, 930], [1580, 890], [2320, 950], [2320, 1130], [1600, 1100]]);
      g.clearRect(0, 0, W, H); put(g, O, { dx: -880, dy: 22, dim: 0.86 }); put(g, O, { flip: 3990, dy: 14, dim: 0.92 }); put(g, O, { dx: -320, dy: 0 });
    }
    if (name === 'cheese') {
      const own = snap(m); g.clearRect(0, 0, W, H); const gr = g.createLinearGradient(0, 1150, 0, 1290); gr.addColorStop(0, '#ffc861'); gr.addColorStop(1, '#e9982c');
      g.fillStyle = gr; g.filter = 'blur(1.5px)'; path(g, [[655, 1352], [800, 1262], [1100, 1196], [1500, 1168], [2000, 1170], [2300, 1196], [2480, 1284], [2300, 1270], [1500, 1240], [1000, 1290], [760, 1372]]); g.fill(); g.filter = 'none'; g.drawImage(own, 0, 0);
    }
    if (name === 'patty') {
      erase(g, cheeseBottom, 34);
      const outline = [[400, 1440], [436, 1370], [480, 1302], [570, 1288], [800, 1288], [1200, 1282], [1500, 1274], [2100, 1280], [2500, 1288], [2610, 1322], [2650, 1390], [2700, 1500], [2700, 1700], [380, 1700], [380, 1500]];
      const own = clip(m, outline); g.clearRect(0, 0, W, H); const [k, kg] = mk();
      fill(kg, [[900, 1240], [2200, 1240], [2200, 1480], [900, 1480]], 0, 34); fill(kg, [[540, 1240], [1030, 1240], [1030, 1500], [640, 1520]], 750, 12); fill(kg, [[2040, 1240], [2700, 1240], [2600, 1420], [2100, 1450]], -640, 12);
      g.drawImage(clip(k, outline), 0, 0); g.drawImage(own, 0, 0);
    }
  };
  const res = {}, pv = mk(1552, 2600);
  pv[1].fillStyle = '#F47C20'; pv[1].fillRect(0, 0, 1552, 2600); let row = 0;
  for (const [name, d] of Object.entries(LAYERS)) {
    const [m, g] = mk(); g.filter = 'blur(1.5px)'; g.fillStyle = '#000';
    for (const a of d.add) { path(g, a); g.fill(); }
    g.globalCompositeOperation = 'destination-out'; for (const a of d.cut || []) { path(g, a); g.fill(); }
    g.filter = 'none'; g.globalCompositeOperation = 'destination-in'; g.drawImage(mc, 0, 0);
    g.globalCompositeOperation = 'source-in'; g.drawImage(ph, 0, 0); g.globalCompositeOperation = 'source-over';
    complete(name, m, g);
    const px = g.getImageData(0, 0, W, H).data; let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (px[(y * W + x) * 4 + 3] > 12) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 = Math.max(0, x0 - 6); y0 = Math.max(0, y0 - 6); x1 = Math.min(W, x1 + 8); y1 = Math.min(H, y1 + 8);
    const [o, og] = mk(Math.round((x1 - x0) * S), Math.round((y1 - y0) * S)); og.imageSmoothingQuality = 'high'; og.drawImage(m, x0, y0, x1 - x0, y1 - y0, 0, 0, o.width, o.height);
    res[name] = { x: x0, y: y0, w: x1 - x0, h: y1 - y0, data: o.toDataURL('image/webp', 0.9) };
    pv[1].drawImage(o, x0 * S, row); row += o.height + 24;
  }
  { // the untouched burger, shown while it is closed
    const [m, g] = mk(); g.drawImage(mc, 0, 0); g.globalCompositeOperation = 'source-in'; g.drawImage(ph, 0, 0);
    const [o, og] = mk(W * S, H * S); og.imageSmoothingQuality = 'high'; og.drawImage(m, 0, 0, o.width, o.height);
    res.whole = { x: 0, y: 0, w: W, h: H, data: o.toDataURL('image/webp', 0.9) };
  }
  return [res, pv[0].toDataURL('image/png')];
}, url(photo), url(mask), LAYERS, SOLID, bunLettuce, cheeseBottom);
await b.close();

mkdirSync('src/assets/burger', { recursive: true });
const meta = {};
for (const [k, v] of Object.entries(out[0])) { const buf = Buffer.from(v.data.split(',')[1], 'base64'); writeFileSync(`src/assets/burger/${k}.webp`, buf); const { data, ...m } = v; meta[k] = m; console.log(k, (buf.length / 1024) | 0, 'KB', JSON.stringify(m)); }
writeFileSync('src/assets/burger/layers.json', JSON.stringify(meta, null, 1));
if (preview) writeFileSync(preview, Buffer.from(out[1].split(',')[1], 'base64'));

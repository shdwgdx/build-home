/**
 * Генератор векторной графики сайта «ТЕРРА».
 * Запуск: node tools/generate-art.mjs
 * Все иллюстрации — авторские SVG, без внешних картинок и шрифтов.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('assets');
const stagesDir = path.join(root, 'stages');
const projectsDir = path.join(root, 'projects');
fs.mkdirSync(stagesDir, { recursive: true });
fs.mkdirSync(projectsDir, { recursive: true });

const save = (file, content) => fs.writeFileSync(file, content.replace(/\n\s*\n/g, '\n').trim() + '\n', 'utf8');

const stageDefs = `
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dee8e3"/><stop offset="1" stop-color="#f7f0e3"/></linearGradient>
  <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9c6a9"/><stop offset="1" stop-color="#93a788"/></linearGradient>
  <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c624c"/><stop offset="1" stop-color="#544534"/></linearGradient>
  <linearGradient id="concrete" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dedbd2"/><stop offset="1" stop-color="#b7b5ac"/></linearGradient>
  <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c39365"/><stop offset="1" stop-color="#9d714b"/></linearGradient>
  <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9ddd9"/><stop offset=".48" stop-color="#8faeb0"/><stop offset="1" stop-color="#b9cdc8"/></linearGradient>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4ecdf"/><stop offset="1" stop-color="#ded2bf"/></linearGradient>
  <linearGradient id="roof" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#596458"/><stop offset="1" stop-color="#39423b"/></linearGradient>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#3d4436" flood-opacity=".16"/></filter>
  <filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>
</defs>`;

const tree = (x, y, s = 1, light = false) => `
<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cx="4" cy="4" rx="48" ry="10" fill="#5c6b51" opacity=".14"/>
  <path d="M-7 0 L-5 -72 L7 -72 L9 0 Z" fill="${light ? '#e5e0d2' : '#8b6c4f'}"/>
  ${light ? '<g stroke="#8d8874" stroke-width="3"><path d="M-2 -12h8M-2 -30h8M-1 -48h7"/></g>' : ''}
  <circle cx="-2" cy="-98" r="43" fill="${light ? '#a8bd98' : '#71896c'}"/>
  <circle cx="-38" cy="-75" r="31" fill="${light ? '#bccdb0' : '#829a79'}"/>
  <circle cx="36" cy="-80" r="34" fill="${light ? '#9cb692' : '#627b60'}"/>
  <circle cx="6" cy="-124" r="28" fill="${light ? '#c6d5bb' : '#8da484'}" opacity=".85"/>
</g>`;

const bush = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="20" cy="6" rx="40" ry="8" fill="#5c6b51" opacity=".12"/><circle cx="0" cy="-12" r="20" fill="#78906f"/><circle cx="27" cy="-18" r="24" fill="#8aa17f"/><circle cx="52" cy="-10" r="18" fill="#6b8467"/></g>`;

const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".62"><ellipse cx="0" cy="0" rx="62" ry="19"/><ellipse cx="-28" cy="-10" rx="36" ry="22"/><ellipse cx="24" cy="-16" rx="44" ry="27"/></g>`;

const dots = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');

const stageScene = (extra = '') => `
${cloud(160, 120, .9)}${cloud(880, 90, 1.1)}
<path d="M0 452 C150 408 265 446 385 430 C540 408 660 448 790 428 C940 405 1070 445 1200 418 L1200 700 L0 700 Z" fill="#d9e2d5" opacity=".72"/>
<path d="M0 505 C180 486 310 520 470 502 C650 482 810 516 980 496 C1080 484 1150 496 1200 490 L1200 700 L0 700 Z" fill="#c6d3bd" opacity=".7"/>
${tree(110, 548, .82)}${tree(1090, 536, .9, true)}
<path d="M0 546 C230 530 420 555 610 542 C820 528 1010 550 1200 536 L1200 700 L0 700 Z" fill="url(#ground)"/>
${dots(26, (i) => `<path d="M${(i * 47 + 18) % 1180 + 10} ${610 + (i % 4) * 19} l4 -12 l4 12" stroke="#7f9875" stroke-width="2" fill="none" opacity=".5"/>`)}
${extra}`;

/* ---------- Этап 1: фундамент ---------- */
const foundation = `
<g filter="url(#soft)">
  <polygon points="342,540 858,540 806,646 394,646" fill="#5d4c3c"/>
  <polygon points="356,548 844,548 798,638 402,638" fill="url(#soil)"/>
  ${dots(38, (i) => `<circle cx="${430 + ((i * 83) % 350)}" cy="${566 + ((i * 47) % 62)}" r="${2 + (i % 3)}" fill="#a58e72" opacity=".55"/>`)}
  <polygon points="356,548 844,548 838,566 362,566" fill="url(#concrete)"/>
  <polygon points="362,566 402,638 420,638 384,566" fill="#c4c0b6"/>
  <polygon points="838,566 798,638 780,638 816,566" fill="#a9a69d"/>
  <polygon points="380,570 820,570 812,580 388,580" fill="#eee9dd" opacity=".8"/>
</g>
<g stroke="#5b5e55" stroke-width="3" opacity=".9">
  ${dots(11, (i) => `<path d="M${400 + i * 38} 548 v-26"/>`)}
</g>
<g fill="url(#wood)" stroke="#7a5c40" stroke-width="2">
  <path d="M330 536 L350 536 L348 646 L328 648 Z"/>
  <path d="M850 536 L870 536 L872 646 L852 646 Z"/>
  <path d="M330 538 L870 538 L870 550 L330 550 Z" opacity=".9"/>
</g>
<g stroke="#6b5b47" stroke-width="3">
  <path d="M310 520 v-52 M310 468 h34"/><path d="M890 520 v-60 M890 460 h-34"/>
</g>
<g transform="translate(950 430)">
  <rect x="0" y="52" width="130" height="22" rx="5" fill="#4e5b50"/>
  <rect x="18" y="30" width="92" height="26" rx="6" fill="#b8734f"/>
  <rect x="30" y="2" width="62" height="28" rx="5" fill="#d9cbb7"/>
  <path d="M14 52 L-24 104 L36 104 L52 52 Z" fill="#7d8a77"/>
  <circle cx="24" cy="80" r="14" fill="#3f4a41"/>
  <path d="M96 30 L142 -8 L158 -2 L112 40 Z" fill="#596458"/>
  <path d="M142 -8 L180 6 L166 26 L158 -2 Z" fill="#7d5a42"/>
  <circle cx="34" cy="80" r="6" fill="#d8d3c6"/>
</g>
<g transform="translate(212 520)"><rect x="0" y="0" width="66" height="52" rx="4" fill="#e3dbca" stroke="#b5a994" stroke-width="2"/><path d="M8 12h50M8 26h50M8 40h50" stroke="#c7bca7" stroke-width="2"/></g>`;

/* ---------- Этап 2: основа ---------- */
const blockWall = (x, y, w, h, rows, cols) => {
  const bw = w / cols, bh = h / rows;
  return dots(rows * cols, (i) => {
    const r = Math.floor(i / cols), c = i % cols;
    const off = (r % 2) * bw / 2;
    const cx = x + c * bw + off;
    return cx + bw <= x + w + 1
      ? `<rect x="${(cx + 1).toFixed(1)}" y="${(y + r * bh + 1).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${(bh - 2).toFixed(1)}" rx="1" fill="${(i % 5 === 0) ? '#d4cdbf' : '#e2dbcd'}"/>`
      : '';
  });
};

const base = `
<g filter="url(#soft)">
  <polygon points="320,522 880,522 836,614 364,614" fill="#d8d4c9"/>
  <polygon points="364,614 836,614 836,632 364,632" fill="#a9a69c"/>
  <polygon points="330,528 870,528 864,540 336,540" fill="#ece7dc"/>
</g>
<g filter="url(#soft)">
  <rect x="392" y="418" width="418" height="110" fill="#cfc9bb"/>
  ${blockWall(392, 418, 418, 110, 5, 9)}
  <polygon points="392,418 430,392 430,500 392,528" fill="#c2bcaf"/>
  <polygon points="810,418 852,392 852,500 810,528" fill="#b7b1a4"/>
  <rect x="392" y="410" width="418" height="10" rx="2" fill="#b0aa9d"/>
  <rect x="470" y="470" width="96" height="58" fill="#7d8a80" opacity=".55"/>
  <rect x="636" y="470" width="96" height="58" fill="#7d8a80" opacity=".55"/>
</g>
<g transform="translate(922 470)">
  ${dots(6, (i) => `<rect x="${(i % 2) * 46}" y="${Math.floor(i / 2) * 34}" width="44" height="30" rx="2" fill="#d9d1c1" stroke="#b7ae9c" stroke-width="2"/>`)}
</g>
<g stroke="#8f7355" stroke-width="7" fill="none">
  <path d="M258 520 L258 362 M306 520 L306 362"/>
  ${dots(6, (i) => `<path d="M258 ${388 + i * 25} h48"/>`)}
</g>
<g fill="url(#wood)"><rect x="240" y="520" width="86" height="12" rx="3"/><rect x="862" y="524" width="86" height="12" rx="3"/></g>`;

/* ---------- Этап 3: каркас ---------- */
const frame = `
<g filter="url(#soft)">
  <polygon points="320,522 880,522 836,614 364,614" fill="#d8d4c9"/>
  <polygon points="364,614 836,614 836,632 364,632" fill="#a9a69c"/>
</g>
<g stroke="#8e6a49" stroke-width="13" stroke-linejoin="round" fill="none" filter="url(#soft)">
  <path d="M362 520 L362 344 L838 344 L838 520"/>
  ${dots(9, (i) => `<path d="M${398 + i * 49} 520 L${398 + i * 49} 344"/>`)}
  <path d="M362 432 L838 432"/>
  <path d="M340 344 L600 172 L860 344"/>
  <path d="M600 172 L600 344"/>
  ${dots(4, (i) => `<path d="M${420 + i * 60} ${344 - i * 30} L${520 + i * 55} ${250 + i * 12}"/>`)}
</g>
<g fill="#c99b70" opacity=".92">
  <polygon points="352,340 600,180 620,192 380,352"/>
  <polygon points="600,180 848,340 828,352 600,192"/>
  <rect x="376" y="420" width="218" height="14" opacity=".65"/>
</g>
<g stroke="#7b623f" stroke-width="4" fill="none">
  <path d="M300 510 V300 M300 300 h70 M300 356 h70 M300 416 h70 M300 470 h70"/>
  <path d="M370 300 V510"/>
</g>
<g fill="#9a7b58"><rect x="294" y="296" width="82" height="12" rx="2"/><rect x="294" y="352" width="82" height="12" rx="2"/><rect x="294" y="412" width="82" height="12" rx="2"/><rect x="294" y="468" width="82" height="12" rx="2"/></g>
<g transform="translate(890 416)"><rect x="0" y="0" width="104" height="106" rx="4" fill="#d8cfbe" stroke="#b4a993" stroke-width="3"/><path d="M0 36h104M0 70h104" stroke="#b4a993" stroke-width="3"/></g>`;

/* ---------- Этап 4: готовый дом ---------- */
const finished = `
<g filter="url(#soft)">
  <rect x="338" y="330" width="524" height="212" fill="url(#wall)"/>
  <polygon points="310,338 600,168 890,338" fill="url(#wall)"/>
  <polygon points="298,344 600,156 902,344 876,344 600,182 324,344 Z" fill="url(#roof)"/>
  <rect x="770" y="330" width="92" height="212" fill="url(#wood)"/>
  ${dots(8, (i) => `<path d="M${778 + i * 11} 332 v208" stroke="#825c3d" stroke-width="2" opacity=".55"/>`)}
</g>
<g>
  <rect x="372" y="376" width="168" height="148" rx="2" fill="#4b5651"/>
  <rect x="378" y="382" width="156" height="136" fill="url(#glass)"/>
  <path d="M378 470 L534 382 M420 518 L534 422" stroke="#e7f0ea" stroke-width="9" opacity=".28"/>
  <rect x="560" y="376" width="168" height="148" rx="2" fill="#4b5651"/>
  <rect x="566" y="382" width="156" height="136" fill="url(#glass)"/>
  <path d="M566 470 L722 382 M608 518 L722 422" stroke="#e7f0ea" stroke-width="9" opacity=".28"/>
  <rect x="734" y="430" width="102" height="112" rx="2" fill="#4b5651"/>
  <rect x="740" y="436" width="90" height="100" fill="url(#glass)"/>
  <rect x="545" y="226" width="110" height="88" rx="2" fill="#4b5651"/>
  <rect x="551" y="232" width="98" height="76" fill="url(#glass)"/>
  <path d="M551 292 L649 232" stroke="#e7f0ea" stroke-width="7" opacity=".3"/>
</g>
<g>
  <path d="M600 182 L600 338" stroke="#d9cfbd" stroke-width="3"/>
  <rect x="606" y="256" width="56" height="82" rx="2" fill="#f6e7c8" opacity=".5" filter="url(#glow)"/>
  <rect x="618" y="266" width="32" height="64" fill="#e5b87a" opacity=".75"/>
</g>
<g filter="url(#soft)">
  <rect x="326" y="540" width="548" height="18" rx="3" fill="url(#wood)"/>
  <rect x="300" y="558" width="600" height="12" rx="3" fill="#9c9a90"/>
  <path d="M430 540 L410 592 L640 592 L620 540 Z" fill="#c5beb1" opacity=".7"/>
</g>
<g>${tree(180, 552, .8)}${tree(1020, 544, .86, true)}${bush(268, 548, .8)}${bush(900, 550, .9)}</g>
<g fill="#f4d9a5" opacity=".55"><circle cx="1030" cy="130" r="4"/><circle cx="1050" cy="116" r="3"/><circle cx="1010" cy="112" r="3"/></g>`;

const stageWrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 700" role="presentation">${stageDefs}${stageScene(body)}</svg>`;
save(path.join(stagesDir, '01-foundation.svg'), stageWrap(foundation));
save(path.join(stagesDir, '02-base.svg'), stageWrap(base));
save(path.join(stagesDir, '03-frame.svg'), stageWrap(frame));
save(path.join(stagesDir, '04-house.svg'), stageWrap(finished));

/* ---------- Галереи проектов ---------- */
const projectDefs = (c) => `
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfeae6"/><stop offset="1" stop-color="#f8f0e2"/></linearGradient>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.plaster}"/><stop offset="1" stop-color="${c.plasterDark}"/></linearGradient>
  <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.wood}"/><stop offset="1" stop-color="${c.woodDark}"/></linearGradient>
  <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d5e5df"/><stop offset=".45" stop-color="${c.glass}"/><stop offset="1" stop-color="#c4d7d0"/></linearGradient>
  <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9c8a9"/><stop offset="1" stop-color="#8fa681"/></linearGradient>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b993"/><stop offset="1" stop-color="#b98f66"/></linearGradient>
  <linearGradient id="roof" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.roof}"/><stop offset="1" stop-color="${c.roofDark}"/></linearGradient>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#3d4436" flood-opacity=".17"/></filter>
  <filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="20"/></filter>
</defs>`;

const colors = {
  p1: { plaster: '#f2e9da', plasterDark: '#ded1bd', wood: '#c89468', woodDark: '#9a6f4a', glass: '#8faeae', roof: '#4f5b50', roofDark: '#323c35', accent: '#b8734f' },
  p2: { plaster: '#ece9de', plasterDark: '#d5d0c1', wood: '#ad825e', woodDark: '#826043', glass: '#86aab0', roof: '#414b43', roofDark: '#2e3630', accent: '#7d9280' },
  p3: { plaster: '#f3ede2', plasterDark: '#ddd4c4', wood: '#a07a56', woodDark: '#765638', glass: '#93ada9', roof: '#4a5149', roofDark: '#333a34', accent: '#b8734f' },
};

const projectBg = (c, water = false) => `
<rect width="1200" height="900" fill="url(#sky)"/>
<circle cx="970" cy="140" r="58" fill="#f7e2b6" opacity=".65"/>
${cloud(180, 150, 1.1)}${cloud(900, 220, .75)}
<path d="M0 520 C170 470 300 512 450 488 C610 462 750 510 900 482 C1030 458 1120 490 1200 474 L1200 900 L0 900 Z" fill="#d7e1d3" opacity=".75"/>
<path d="M0 620 C230 596 420 632 620 612 C830 590 1010 624 1200 604 L1200 900 L0 900 Z" fill="url(#ground)"/>
${water ? `<path d="M0 690 C260 674 520 704 760 686 C950 672 1090 692 1200 682 L1200 900 L0 900 Z" fill="#8fb0ae"/><g stroke="#c9ddda" stroke-width="4" opacity=".35"><path d="M60 748h180M420 780h260M840 736h240M180 840h300M700 850h340"/></g>` : ''}
${tree(112, 610, .95)}${tree(1090, 600, 1, true)}`;

const gableHouse = (c) => `
<g filter="url(#soft)">
  <rect x="262" y="330" width="660" height="306" fill="url(#wall)"/>
  <polygon points="232,338 592,148 952,338" fill="url(#wall)"/>
  <polygon points="222,344 592,140 962,344 926,344 592,176 258,344 Z" fill="url(#roof)"/>
  <rect x="818" y="330" width="104" height="306" fill="url(#wood)"/>
  ${dots(9, (i) => `<path d="M${828 + i * 11} 332 v302" stroke="#805a3e" stroke-width="2" opacity=".45"/>`)}
</g>
<g>
  <rect x="310" y="392" width="196" height="176" rx="2" fill="#46514a"/>
  <rect x="318" y="400" width="180" height="160" fill="url(#glass)"/>
  <path d="M318 512 L498 400 M370 560 L498 444" stroke="#f0f7f2" stroke-width="12" opacity=".26"/>
  <rect x="536" y="392" width="196" height="176" rx="2" fill="#46514a"/>
  <rect x="544" y="400" width="180" height="160" fill="url(#glass)"/>
  <path d="M544 512 L724 400 M596 560 L724 444" stroke="#f0f7f2" stroke-width="12" opacity=".26"/>
  <rect x="550" y="226" width="84" height="78" rx="2" fill="#46514a"/>
  <rect x="558" y="234" width="68" height="62" fill="url(#glass)"/>
  <rect x="294" y="522" width="92" height="114" rx="3" fill="url(#wood)"/>
  <circle cx="370" cy="582" r="5" fill="#e8dcc2"/>
  <rect x="654" y="492" width="118" height="144" rx="2" fill="#46514a"/>
  <rect x="662" y="500" width="102" height="128" fill="url(#glass)"/>
</g>
<g filter="url(#soft)"><rect x="236" y="636" width="728" height="20" rx="3" fill="url(#wood)"/><rect x="206" y="656" width="788" height="14" rx="3" fill="#b0ab9e"/></g>
${bush(212, 640, 1.15)}${bush(900, 644, 1.3)}
<path d="M520 670 Q600 690 680 670" stroke="#d9cdb8" stroke-width="34" fill="none" opacity=".8"/>`;

const flatHouse = (c) => `
<g filter="url(#soft)">
  <rect x="188" y="404" width="824" height="232" fill="url(#wall)"/>
  <rect x="168" y="384" width="864" height="24" rx="2" fill="url(#roof)"/>
  <rect x="892" y="404" width="120" height="232" fill="url(#wood)"/>
</g>
<g>
  <rect x="216" y="428" width="196" height="182" rx="2" fill="#46514a"/><rect x="224" y="436" width="180" height="166" fill="url(#glass)"/>
  <rect x="430" y="428" width="196" height="182" rx="2" fill="#46514a"/><rect x="438" y="436" width="180" height="166" fill="url(#glass)"/>
  <rect x="644" y="428" width="196" height="182" rx="2" fill="#46514a"/><rect x="652" y="436" width="180" height="166" fill="url(#glass)"/>
  ${dots(3, (i) => `<path d="M${230 + i * 214} 590 L${400 + i * 214} 436" stroke="#f0f7f2" stroke-width="12" opacity=".25"/>`)}
</g>
<g fill="url(#wood)">${dots(5, (i) => `<rect x="${208 + i * 214}" y="406" width="14" height="230"/>`)}</g>
<g filter="url(#soft)"><rect x="150" y="636" width="900" height="18" rx="3" fill="url(#wood)"/><rect x="120" y="654" width="960" height="12" rx="3" fill="#a9a69a"/></g>
${dots(7, (i) => `<path d="M${190 + i * 35} 636 v-52" stroke="#9b8a6c" stroke-width="3"/><path d="M${190 + i * 35} 592 q16 -22 32 0" stroke="${c.accent}" stroke-width="3" fill="none"/>`)}
${bush(880, 640, 1.1)}`;

const townhouses = (c) => {
  const one = (x, tone) => `
  <g filter="url(#soft)">
    <rect x="${x}" y="326" width="252" height="308" fill="url(#wall)"/>
    <polygon points="${x - 12},334 ${x + 126},238 ${x + 264},334" fill="url(#roof)"/>
    <rect x="${x + 186}" y="326" width="66" height="308" fill="${tone}"/>
    <rect x="${x + 22}" y="376" width="88" height="98" rx="2" fill="#46514a"/>
    <rect x="${x + 30}" y="384" width="72" height="82" fill="url(#glass)"/>
    <rect x="${x + 22}" y="504" width="88" height="112" rx="2" fill="#46514a"/>
    <rect x="${x + 30}" y="512" width="72" height="96" fill="url(#glass)"/>
    <rect x="${x + 136}" y="486" width="42" height="130" rx="2" fill="url(#wood)"/>
  </g>`;
  return `${one(168, 'url(#wood)')}${one(430, '#b79a79')}${one(692, 'url(#wood)')}
  <rect x="132" y="632" width="948" height="14" rx="3" fill="#c9c2b3"/>
  <path d="M120 660 H1080" stroke="#b7b0a1" stroke-width="4" stroke-dasharray="26 22"/>
  ${tree(1080, 636, .7)}${bush(120, 634, .75)}`;
};

const interior = (c, variant = 0) => `
<rect width="1200" height="900" fill="#f4eee4"/>
<rect x="0" y="0" width="1200" height="628" fill="#eee6d9"/>
<rect x="0" y="628" width="1200" height="272" fill="url(#floor)"/>
${dots(10, (i) => `<path d="M0 ${652 + i * 26} H1200" stroke="#9b7554" stroke-width="2" opacity=".18"/>`)}
<g filter="url(#soft)">
  <rect x="120" y="92" width="500" height="470" rx="4" fill="#46514a"/>
  <rect x="134" y="106" width="472" height="442" fill="url(#glass)"/>
  <path d="M134 500 L606 106" stroke="#f2f8f3" stroke-width="22" opacity=".25"/>
  <path d="M250 548 V106 M430 106 V548" stroke="#46514a" stroke-width="10"/>
</g>
<path d="M136 360 C240 316 330 344 420 300 C510 256 560 290 604 262 V548 H136 Z" fill="#a8bd98" opacity=".5"/>
<rect x="712" y="122" width="300" height="230" rx="2" fill="${c.accent}" opacity=".75"/>
<rect x="736" y="146" width="252" height="182" fill="#efe6d6" opacity=".55"/>
<g filter="url(#soft)">
  <rect x="182" y="520" width="420" height="122" rx="18" fill="#d9d2c3"/>
  <rect x="168" y="478" width="448" height="96" rx="22" fill="#e7e0d1"/>
  <rect x="190" y="442" width="108" height="76" rx="14" fill="${c.accent}" opacity=".7"/>
  <rect x="310" y="450" width="104" height="68" rx="14" fill="#b9c4b2"/>
</g>
<ellipse cx="430" cy="706" rx="236" ry="52" fill="#e8ddc9"/>
<rect x="338" y="660" width="184" height="14" rx="6" fill="url(#wood)"/>
<path d="M360 674 v54 M500 674 v54" stroke="#8b6c4f" stroke-width="10"/>
<g transform="translate(1010 628)">
  <path d="M-36 0 L-22 -112 H22 L36 0 Z" fill="url(#wood)"/>
  <path d="M-64 -112 H64 L44 -134 H-44 Z" fill="${c.accent}"/>
  <ellipse cx="0" cy="-58" rx="30" ry="8" fill="#e4d2b3" opacity=".7"/>
</g>
${bush(1070, 636, .9)}
<g stroke="#8b7359" stroke-width="3" fill="none"><path d="M880 566 v-58"/><circle cx="880" cy="498" r="18" fill="url(#glass)"/></g>
${variant === 1 ? `<rect x="712" y="400" width="330" height="150" rx="8" fill="#e4d8c5"/><rect x="738" y="424" width="278" height="10" fill="${c.accent}"/><rect x="738" y="452" width="230" height="8" fill="#b4ac9b"/><rect x="738" y="476" width="254" height="8" fill="#b4ac9b"/>` : ''}`;

const projectWrap = (c, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" role="img">${projectDefs(c)}${body}</svg>`;

for (const id of ['p1', 'p2', 'p3']) {
  const c = colors[id];
  const exterior = id === 'p1' ? gableHouse(c) : id === 'p2' ? flatHouse(c) : townhouses(c);
  const bg = projectBg(c, id === 'p2');
  save(path.join(projectsDir, `${id}-1.svg`), projectWrap(c, `${bg}${exterior}`));
  // Крупный план фасада: тот же дом, приближенный и смещённый.
  const zoom = id === 'p2'
    ? 'translate(-250 -190) scale(1.55)'
    : id === 'p3' ? 'translate(-120 -210) scale(1.5)' : 'translate(-180 -170) scale(1.5)';
  save(path.join(projectsDir, `${id}-2.svg`), projectWrap(c, `${bg}<g transform="${zoom}">${exterior}</g>`));
  save(path.join(projectsDir, `${id}-3.svg`), projectWrap(c, interior(c, id === 'p2' ? 1 : 0)));
}

console.log('Готово: 4 этапа и 9 изображений галерей.');

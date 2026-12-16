// PNG ikonlarını bağımlılıksız üretir: node tools/make-icons.js
const fs = require('fs'), zlib = require('zlib'), path = require('path');

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, px) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
// yuvarlatılmış dikdörtgen için işaretli uzaklık
function rr(x, y, x0, y0, w, h, r) {
  const cx = x0 + w / 2, cy = y0 + h / 2;
  const qx = Math.abs(x - cx) - (w / 2 - r), qy = Math.abs(y - cy) - (h / 2 - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function render(size, rounded) {
  const px = Buffer.alloc(size * size * 4);
  const s = size / 512, SS = 3;
  const bg = hex('#121218'), holo = hex('#22c4ff'), g1 = hex('#7c5cff'), g2 = hex('#e93d82');
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let acc = [0, 0, 0, 0];
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const X = (x + (sx + .5) / SS) / s, Y = (y + (sy + .5) / SS) / s;
      let c = [0, 0, 0, 0];
      const over = (col, a) => { c = [col[0] * a + c[0] * (1 - a), col[1] * a + c[1] * (1 - a), col[2] * a + c[2] * (1 - a), a + c[3] * (1 - a)]; };
      if (!rounded || rr(X, Y, 0, 0, 512, 512, 112) <= 0) over(bg, 1);
      if (Math.abs(rr(X, Y, 96, 96, 220, 220, 48)) <= 8) over(holo, .35);
      if (Math.abs(rr(X, Y, 146, 146, 220, 220, 48)) <= 8) over(holo, .7);
      if (rr(X, Y, 196, 196, 220, 220, 48) <= 0) {
        const t = ((X - 196) + (Y - 196)) / 440;
        over([g1[0] + (g2[0] - g1[0]) * t, g1[1] + (g2[1] - g1[1]) * t, g1[2] + (g2[2] - g1[2]) * t], 1);
      }
      acc = acc.map((v, i) => v + c[i]);
    }
    const n = SS * SS, a = acc[3] / n, o = (y * size + x) * 4;
    px[o] = a ? acc[0] / n / a : 0; px[o + 1] = a ? acc[1] / n / a : 0; px[o + 2] = a ? acc[2] / n / a : 0; px[o + 3] = a * 255;
  }
  return px;
}
const dir = path.join(__dirname, '..', 'icons');
for (const [size, rounded] of [[180, false], [192, true], [512, true]]) {
  fs.writeFileSync(path.join(dir, `icon-${size}.png`), png(size, render(size, rounded)));
  console.log('icon-' + size + '.png');
}

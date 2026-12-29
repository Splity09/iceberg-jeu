if (!Array.prototype.at) Object.defineProperty(Array.prototype, 'at', { configurable: true, writable: true, value(i) { return this[i < 0 ? this.length + i : i]; } });
const G = window.CanvasRenderingContext2D?.prototype;
if (G && !G.roundRect) G.roundRect = function (x, y, l, h, r = 0) { r = Math.min(r, l / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + l, y, x + l, y + h, r); this.arcTo(x + l, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + l, y, r); this.closePath(); };

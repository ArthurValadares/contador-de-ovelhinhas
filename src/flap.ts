/** Mostrador de paletas (split-flap): cada dígito gira o tambor até o alvo. */
const FLIP_MS = 80;

function half(kind: string): { el: HTMLElement; text: HTMLElement } {
  const el = document.createElement('span');
  el.className = `half ${kind}`;
  const text = el.appendChild(document.createElement('b'));
  text.textContent = '0';
  return { el, text };
}

class Digit {
  readonly el = document.createElement('span');
  private readonly top = half('top');
  private readonly bottom = half('bottom');
  private readonly leafTop = half('top leaf');
  private readonly leafBottom = half('bottom leaf');
  private value = 0;
  private target = 0;
  private spinning = false;

  constructor() {
    this.el.className = 'flap';
    this.el.append(this.top.el, this.bottom.el, this.leafTop.el, this.leafBottom.el);
  }

  async set(target: number): Promise<void> {
    this.target = target;
    if (this.spinning) return;
    this.spinning = true;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    while (this.value !== this.target) {
      const next = still ? this.target : (this.value + 1) % 10;
      if (!still) await this.flip(next);
      for (const h of [this.top, this.bottom, this.leafTop, this.leafBottom]) h.text.textContent = String(next);
      this.value = next;
    }
    this.spinning = false;
  }

  private async flip(next: number): Promise<void> {
    this.top.text.textContent = this.leafBottom.text.textContent = String(next);
    const run = (el: HTMLElement, from: number, to: number): Promise<Animation> =>
      el.animate(
        [{ transform: `rotateX(${from}deg)`, visibility: 'visible' }, { transform: `rotateX(${to}deg)`, visibility: 'visible' }],
        { duration: FLIP_MS / 2, fill: 'forwards' },
      ).finished;
    await run(this.leafTop.el, 0, -90);
    await run(this.leafBottom.el, 90, 0);
    this.bottom.text.textContent = String(next);
    for (const leaf of [this.leafTop.el, this.leafBottom.el]) leaf.getAnimations().forEach((a) => a.cancel());
  }
}

export class FlapCounter {
  readonly el = document.createElement('span');
  private readonly digits: Digit[] = [];

  constructor() {
    this.el.className = 'counter';
    this.el.setAttribute('role', 'img');
  }

  set(value: number): void {
    const text = String(value).padStart(Math.max(3, this.digits.length), '0');
    while (this.digits.length < text.length) {
      const digit = new Digit();
      this.digits.push(digit);
      this.el.append(digit.el);
    }
    this.el.setAttribute('aria-label', String(value));
    this.digits.forEach((d, i) => void d.set(Number(text[i])));
  }
}

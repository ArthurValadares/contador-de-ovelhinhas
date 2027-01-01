import '@picocss/pico/css/pico.pink.min.css';
import './style.css';
import { MODEL, PROFILE } from './config.ts';
import { FlapCounter } from './flap.ts';
import { renderHeatmap } from './heatmap.ts';
import { PERIODS } from './periods.ts';
import { SheepSeries } from './stochastic.ts';

function must(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} não encontrado`);
  return el;
}

/** Observer: cada visão assina o relógio. */
type Listener = (now: Date) => void;
function clock(listeners: Listener[], everyMs: number): void {
  const tick = (): void => {
    const now = new Date();
    listeners.forEach((notify) => notify(now));
  };
  tick();
  setInterval(tick, everyMs);
}

const series = new SheepSeries(MODEL);

const views = PERIODS.map(({ label, since }): Listener => {
  const card = must('counters').appendChild(document.createElement('article'));
  const link = document.createElement('a');
  link.href = PROFILE.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = PROFILE.handle;
  const counter = new FlapCounter();
  const noun = document.createElement('span');
  card.append(link, ' abateu', counter.el, noun);
  return (now) => {
    const count = series.between(since(now).getTime(), now.getTime());
    counter.set(count);
    noun.textContent = `${count === 1 ? 'ovelhinha' : 'ovelhinhas'} ${label}`;
  };
});

clock([...views, (now) => renderHeatmap(must('heatmap'), series, now)], 60_000);

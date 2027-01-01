import { day } from './periods.ts';
import type { SheepSeries } from './stochastic.ts';

/** Linha do tempo de 53 semanas no estilo do histórico de commits do GitHub. */
export function renderHeatmap(root: HTMLElement, series: SheepSeries, now: Date): void {
  const first = day(now, -now.getDay() - 52 * 7);
  const days: { date: Date; count: number }[] = [];
  for (let d = first; d <= now; d = day(d, 1)) {
    days.push({ date: d, count: series.between(d.getTime(), Math.min(day(d, 1).getTime(), now.getTime())) });
  }
  const max = Math.max(1, ...days.map((d) => d.count));

  const el = (cls: string, text = ''): HTMLElement => {
    const node = document.createElement('i');
    node.className = cls;
    node.textContent = text;
    return node;
  };
  const months = days
    .filter((d) => d.date.getDay() === 0 && d.date.getDate() <= 7)
    .map((d) => {
      const label = el('month', d.date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''));
      label.style.gridColumn = String(Math.round((d.date.getTime() - first.getTime()) / 604_800_000) + 1);
      return label;
    });
  const cells = days.map(({ date, count }, i) => {
    const cell = el(`cell l${Math.ceil((count / max) * 4)}`);
    cell.style.gridArea = `${date.getDay() + 2} / ${Math.floor(i / 7) + 1}`;
    cell.title = `${count} em ${date.toLocaleDateString('pt-BR')}`;
    return cell;
  });
  root.replaceChildren(...months, ...cells);
  root.parentElement?.scrollTo({ left: root.scrollWidth });
}

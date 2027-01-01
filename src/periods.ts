/** Meia-noite local de `d`, deslocada em `days` dias. */
export const day = (d: Date, days = 0): Date =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);

/** Início de cada período; a semana começa no domingo, como no GitHub. */
export const PERIODS: ReadonlyArray<{ label: string; since: (now: Date) => Date }> = [
  { label: 'hoje', since: (n) => day(n) },
  { label: 'essa semana', since: (n) => day(n, -n.getDay()) },
  { label: 'esse mês', since: (n) => new Date(n.getFullYear(), n.getMonth(), 1) },
  { label: 'esse ano', since: (n) => new Date(n.getFullYear(), 0, 1) },
];

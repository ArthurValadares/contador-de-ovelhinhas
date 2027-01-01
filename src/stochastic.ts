/** Função afim estocástica: passos inteiros em [0, M] que orbitam a reta a·t + b. */
export interface ModelConfig {
  start: number;
  stepMs: number;
  a: number;
  b: number;
  M: number;
  kappa: number;
  theta: number;
  seed: number;
}

/** Fonte uniforme em [0, 1) (Strategy: pode ser trocada em testes). */
export type Rng = () => number;

/** PRNG mulberry32: mesma semente, mesmo histórico para todos os visitantes. */
export function mulberry32(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Gamma(shape, 1) por Marsaglia–Tsang. */
function gamma(shape: number, rng: Rng): number {
  if (shape < 1) return gamma(shape + 1, rng) * rng() ** (1 / shape);
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    const x =
      Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
    const v = (1 + c * x) ** 3;
    if (v > 0 && Math.log(1 - rng()) < (x * x) / 2 + d * (1 - v + Math.log(v)))
      return d * v;
  }
}

/** Sorteia um inteiro em [0, M] com média ≈ `mean`: Beta escalada + arredondamento estocástico. */
export function sampleStep(
  mean: number,
  M: number,
  kappa: number,
  rng: Rng,
): number {
  const p = Math.min(1, Math.max(0, mean / M));
  const x = gamma(p * kappa, rng);
  const y = gamma((1 - p) * kappa, rng);
  const v = (M * x) / (x + y);
  return Math.floor(v) + (rng() < v % 1 ? 1 : 0);
}

/** Série acumulada, calculada sob demanda e memorizada. */
export class SheepSeries {
  private readonly totals: number[] = [0];
  private readonly rng: Rng;
  readonly config: ModelConfig;

  constructor(config: ModelConfig, rng: Rng = mulberry32(config.seed)) {
    const { M, a } = config;
    if (!Number.isInteger(M) || M < 1 || a < 0 || a > M) {
      throw new RangeError("exige M inteiro >= 1 e 0 <= a <= M");
    }
    this.config = config;
    this.rng = rng;
  }

  /** Total acumulado após `n` passos. */
  total(n: number): number {
    const { a, b, M, kappa, theta } = this.config;
    while (this.totals.length <= n) {
      const t = this.totals.length - 1;
      const sum = this.totals[t] ?? 0;
      // Média alvo ajustada pelo erro acumulado em relação à reta.
      const mean = a + theta * (a * t + b - sum);
      this.totals.push(sum + sampleStep(mean, M, kappa, this.rng));
    }
    return this.totals[Math.max(0, n)] ?? 0;
  }

  /** Quantidade entre dois instantes (ms). Datas anteriores ao início valem 0. */
  between(from: number, to: number): number {
    const { start, stepMs } = this.config;
    const step = (ms: number): number =>
      Math.max(0, Math.floor((ms - start) / stepMs));
    return this.total(step(to)) - this.total(step(from));
  }
}

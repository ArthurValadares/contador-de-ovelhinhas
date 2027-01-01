import type { ModelConfig } from "./stochastic.ts";

/** Quem está sendo contado. Edite aqui. */
export const PROFILE = {
  handle: "@carlosvts_",
  url: "https://www.instagram.com/carlosvts_/#",
} as const;

/** Um passo = 1 hora. Mudar qualquer valor reescreve todo o histórico. */
export const MODEL: ModelConfig = {
  start: new Date(2027, 0, 1).getTime(),
  stepMs: 3_600_000,
  a: 0.12, // média por passo (~3 por dia)
  b: 0, // deslocamento inicial da reta
  M: 10, // máximo por passo
  kappa: 2, // concentração da Beta: menor = mais rajadas
  theta: 0.5, // força da reversão à média, em (0, 1]
  seed: 6969,
};

# 💋 Contador de ovelhinhas

"@fulano abateu x ovelhinhas" hoje, na semana, no mês e no ano, com mostrador de paletas e histórico estilo GitHub. Os números são **simulados**.

## Rodando (Node 22.18+)

```sh
git init -b main   # antes do install, para o Husky ativar o hook
npm install
npm run dev
npm test && npm run build
```

## Personalização

Perfil, link e parâmetros ficam em `src/config.ts`.

## Modelo

Em cada passo t (1 hora), com total acumulado S:

1. média alvo `m = a + θ(a·t + b − S)`, com `p = m/M` limitado a [0,01; 0,99];
2. `v = M · Beta(pκ, (1−p)κ)`;
3. `k = ⌊v⌋ + Bernoulli(v − ⌊v⌋)`.

O PRNG tem semente fixa, então não há backend e o histórico é o mesmo para todos. Os cortes de dia, semana, mês e ano seguem o fuso do visitante.

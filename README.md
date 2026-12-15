# Canivetin Ferramentas

Calculadoras grátis e sem cadastro em [ferramentas.canivetin.com.br](https://ferramentas.canivetin.com.br). Tudo é calculado no navegador.

## Ferramentas

- Calculadora de rescisão CLT (aviso prévio proporcional, férias, 13º, FGTS, INSS e IRRF de 2026)

## Rodando

```bash
npm install
npm run dev     # http://localhost:4321
npm test        # testes dos cálculos
npm run build   # site estático em dist/
```

## Estrutura

- `src/lib/` cálculos puros e tabelas oficiais (`tabelas-2026.ts` concentra INSS e IRRF)
- `src/pages/` uma página por ferramenta, com o texto explicativo e o FAQ
- `tests/` testes com Vitest

Anúncios: defina `PUBLIC_ADSENSE_CLIENT` no ambiente de build para ativar os espaços de AdSense.

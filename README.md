# Canivetin Ferramentas

Calculadoras grátis e sem cadastro em [ferramentas.canivetin.com.br](https://ferramentas.canivetin.com.br). Tudo é calculado no navegador.

## Ferramentas

- Rescisão CLT (aviso prévio proporcional, férias, 13º, FGTS, INSS e IRRF de 2026)
- Salário líquido
- Férias e 13º salário
- Gerador de QR Code Pix (BR Code estático, validado com o exemplo do manual do Banco Central)
- Preço de freela (valor da hora com MEI ou Simples)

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

Variáveis de build (veja `.env.example`): `PUBLIC_GOATCOUNTER_URL` liga o analytics ([deploy/ANALYTICS.md](deploy/ANALYTICS.md)) e `PUBLIC_ADSENSE_CLIENT` ativa os espaços de AdSense.

## Publicação na VM

O site é estático: a VM só precisa do Node 22 pra gerar o build e de um servidor web pra servir a pasta `dist/`.

1. Primeira vez:
   ```bash
   git clone https://github.com/eduardoluiz7/canivetin ~/apps/canivetin
   cd ~/apps/canivetin && ./deploy/atualizar.sh
   ```
2. Copie o trecho de `deploy/Caddyfile` pro Caddyfile da VM e rode `sudo systemctl reload caddy` (ou use `deploy/nginx.conf` se a VM usa Nginx).
3. No DNS do canivetin.com.br, crie um registro `A` de `ferramentas` apontando pro IP da VM.

Pra atualizar depois: `cd ~/apps/canivetin && ./deploy/atualizar.sh`. O Caddy já serve o build novo, sem reiniciar nada.

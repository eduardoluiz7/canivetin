# Canivetin Ferramentas

> O gerador de currículo (curriculo.canivetin.com.br) é outro app, na pasta [`curriculo/`](curriculo/README.md).

Calculadoras e ferramentas de PDF e imagem, grátis e sem cadastro, em [ferramentas.canivetin.com.br](https://ferramentas.canivetin.com.br). Tudo é calculado no navegador.

## Ferramentas

- **Trabalho e dinheiro:** rescisão CLT, salário líquido, férias e 13º, preço de freela, QR Code Pix
- **PDF:** juntar, dividir, organizar (girar, reordenar, apagar), assinar, imagens para PDF, PDF para imagem
- **Imagem:** foto 3x4 (folha 10x15), HEIC para JPG, comprimir imagem

Tudo roda no navegador: pdf-lib para editar PDFs, PDF.js para desenhar as páginas, heic2any para HEIC.

## Domínio raiz e guias

A pasta [`raiz/`](raiz/) é o site de canivetin.com.br: home, guias, sobre, contato e privacidade. Ela não tem `package.json`: usa as dependências, os cálculos e os componentes daqui.

- Os valores dos exemplos são calculados no build com `src/lib/`. Mudou a tabela do ano, os exemplos mudam junto.
- Os guias ficam listados em `src/data/guias.ts` e as leis citadas em `src/data/fontes.ts`.
- `npm run dev:raiz` abre só esse site. `npm run build` gera os dois.

## Rodando

```bash
npm install
npm run dev     # http://localhost:4321
npm test        # testes dos cálculos
npm run build   # sites estáticos em dist/ e raiz/dist/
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

# Canivetin Currículo

Gerador de currículo grátis e sem cadastro, em [curriculo.canivetin.com.br](https://curriculo.canivetin.com.br). Faz parte do [Canivetin](https://ferramentas.canivetin.com.br).

- Formulário com prévia ao vivo do PDF
- 4 modelos (Clássico, Moderno, Compacto, Executivo) e 5 cores
- PDF com texto de verdade, uma coluna e fontes embutidas, que sistemas de triagem (ATS) conseguem ler
- Nota de 0 a 100 com o que melhorar, verbos de ação e habilidades por área
- Versão em inglês (títulos e datas), vários currículos salvos, backup em JSON
- Tudo no navegador: os dados ficam no `localStorage` e nada vai para servidor

## Como funciona

O PDF é montado com [pdf-lib](https://pdf-lib.js.org) em `src/lib/pdf.ts`, que faz a quebra de linhas e de páginas. A prévia desenha esse mesmo PDF com o PDF.js, então o que aparece na tela é exatamente o arquivo baixado.

- `src/lib/tipos.ts` modelo de dados e textos em português e inglês
- `src/lib/pdf.ts` layout dos 4 modelos
- `src/lib/pontuacao.ts` revisão e nota
- `src/lib/dicas.ts` verbos e habilidades por área
- `src/lib/exemplos.ts` currículos de exemplo das páginas de modelo (`/?exemplo=estagio` abre um no editor)
- `src/scripts/editor.ts` o editor
- `src/pages/` o gerador e as páginas de guia

## Rodando

```bash
npm install
npm run dev         # http://localhost:4321
npm test            # testes
npm run build       # site estático em dist/
npm run miniaturas  # refaz as imagens public/modelos/*.png (precisa do pdftoppm, pacote poppler-utils)
```

Variáveis de build (veja `.env.example`): `PUBLIC_GOATCOUNTER_URL` liga o analytics e `PUBLIC_ADSENSE_CLIENT` ativa os espaços de AdSense.

## Publicação na VM

O app fica na pasta `curriculo/` do repositório canivetin, que já está clonado em `~/apps/canivetin`. Ele tem `package.json` e `dist/` próprios.

1. Primeira vez:
   ```bash
   cd ~/apps/canivetin && git pull
   cp .env curriculo/.env   # mesmo analytics e AdSense do ferramentas
   ./curriculo/deploy/atualizar.sh
   ```
2. Copie o trecho de `curriculo/deploy/Caddyfile` para o Caddyfile da VM e rode `sudo systemctl reload caddy`.
3. No DNS do canivetin.com.br (GoDaddy), crie um registro `A` de `curriculo` apontando para o IP da VM.

Para atualizar depois: `cd ~/apps/canivetin && ./curriculo/deploy/atualizar.sh`.

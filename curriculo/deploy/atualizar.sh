#!/usr/bin/env bash
# Atualiza o gerador de currículo na VM: baixa a main, roda os testes e gera o build em dist/.
# Uso: ./curriculo/deploy/atualizar.sh   (de dentro do repositório canivetin)
set -euo pipefail
cd "$(dirname "$0")/.."

git pull --ff-only
npm ci
npm test
npm run build

echo "Build pronto em $(pwd)/dist"

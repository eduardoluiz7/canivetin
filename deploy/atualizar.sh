#!/usr/bin/env bash
# Atualiza os sites na VM: baixa a main, roda os testes e gera o build em dist/ (ferramentas)
# e raiz/dist/ (canivetin.com.br).
# Uso: ./deploy/atualizar.sh   (de dentro da pasta do repositório)
set -euo pipefail
cd "$(dirname "$0")/.."

git pull --ff-only
npm ci
npm test
npm run build

echo "Build pronto em $(pwd)/dist e $(pwd)/raiz/dist"

# Analytics com GoatCounter

GoatCounter conta visitas sem cookies e sem guardar dados pessoais, então o site não precisa de banner de consentimento. Roda como um binário Go com SQLite, usa poucos MB de memória e serve todos os apps do canivetin.

## 1. DNS

Crie um registro `A` de `analytics` apontando pro IP da VM.

## 2. Instalar na VM

Confira o nome exato do arquivo na [página de releases](https://github.com/arp242/goatcounter/releases) (versão atual: v2.7.0).

```bash
cd /tmp
curl -LO https://github.com/arp242/goatcounter/releases/download/v2.7.0/goatcounter-v2.7.0-linux-amd64.gz
gunzip goatcounter-v2.7.0-linux-amd64.gz
sudo install -m 755 goatcounter-v2.7.0-linux-amd64 /usr/local/bin/goatcounter
mkdir -p ~/apps/goatcounter
```

## 3. Criar o site e o seu usuário

```bash
cd ~/apps/goatcounter
goatcounter db create site \
  -db sqlite+/home/ubuntu/apps/goatcounter/goatcounter.sqlite3 \
  -createdb \
  -vhost analytics.canivetin.com.br \
  -user.email SEU_EMAIL
```

O comando pede uma senha pro painel.

## 4. Serviço e Caddy

```bash
sudo cp ~/apps/canivetin/deploy/goatcounter.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now goatcounter
```

Copie o bloco `analytics.canivetin.com.br` de `deploy/Caddyfile` pro Caddyfile da VM e rode `sudo systemctl reload caddy`. O painel fica em https://analytics.canivetin.com.br.

## 5. Ligar no site

```bash
cd ~/apps/canivetin
cp .env.example .env   # já vem com PUBLIC_GOATCOUNTER_URL preenchido
./deploy/atualizar.sh
```

## O que aparece no painel

- Visitas por página, origem (Google, direto, redes), país, navegador e tamanho de tela.
- Eventos de uso, que contam quando alguém chega a ver um resultado: `usou-rescisao`, `usou-salario-liquido`, `usou-ferias`, `usou-13`, `usou-pix`, `usou-freela`, além de `pix-copiou`, `pix-baixou-png` e `pix-baixou-svg`. Nenhum valor digitado é enviado.

## Backup

O banco é o arquivo `~/apps/goatcounter/goatcounter.sqlite3`. Dá pra copiar pro Object Storage da Magalu com um cron diário, como no plano do Dudu.

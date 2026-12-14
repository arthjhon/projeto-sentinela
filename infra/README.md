# Infra — Sentinela

Infraestrutura como código da plataforma: stack de dados, broker MQTT, nginx, serviços systemd e
scripts de operação. Os workflows de CI/CD ficam em `.github/workflows/`.

> **O runbook de operação da produção não fica neste repositório público.** Instalação na VM,
> usuários e chaves de deploy, rotação de segredos, backup e restauração são documentados pela
> equipe em local privado. Aqui fica só o necessário para entender o código e desenvolver localmente.

## O que há aqui

| Pasta | Conteúdo |
|---|---|
| `stack/` | `compose.yml` da stack de dados (InfluxDB, Telegraf, Mosquitto, worker) e `compose.dev.yml` para desenvolvimento; `.env.example` com as variáveis |
| `stack/mosquitto/` | Configuração do broker: porta pública só leitura para navegadores e porta autenticada para as placas |
| `stack/telegraf/` | `telegraf.conf`: assina os tópicos MQTT e grava cada leitura no InfluxDB |
| `bin/` | Scripts: deploy da stack com validação do compose, bootstrap e backup do InfluxDB, backup do broker, usuários do broker e provisionamento de placas (`provision-board.py`) |
| `nginx/` | Site estático e proxy `/influx/q` (consultas InfluxQL nomeadas, só leitura; o token fica no servidor) |
| `systemd/` | Timers de backup |
| `tests/` | Testes de shell e Python dos scripts e do compose |

## Testes locais

```bash
bash infra/tests/validate-compose.test.sh   # política do validador
bash infra/tests/stack-deploy.test.sh       # deploy ponta a ponta (projeto sentinela-stack-test); publica 127.0.0.1:9001
                                            # no host: falha se outro broker já ocupa essa porta
bash infra/tests/influx-ops.test.sh         # bootstrap + backup em InfluxDB descartável
bash infra/tests/mosquitto.test.sh          # ACL do broker (container descartável, ~60 s)
```

O teste do deploy roda como usuário comum com `SENTINELA_DEPLOY_ROOT=<tmp>` (prefixo de todos os
caminhos; ignorado como root), usa volumes `sentinela-stack-test_*` e remove só o que criou; nunca
toca nos volumes `sentinela-influxdb-*` da máquina.

## Dev local: dados da ANA (`/admin/contexto`)

A página de contexto ambiental lê chuva/vazão/nível do bucket `externos` (consulta `ana`, `db=externos`).
No InfluxDB local, com o token de admin em `INFLUX_TOKEN` (lido com `read -rs`, nunca na linha de comando):

```bash
C=<container-influx>; O="$INFLUXDB_ORG"
docker exec -e INFLUX_TOKEN "$C" influx bucket create --org "$O" --name externos --retention 0
EXT=$(docker exec -e INFLUX_TOKEN "$C" influx bucket list --org "$O" --name externos --json | jq -r '.[0].id')
IOT=$(docker exec -e INFLUX_TOKEN "$C" influx bucket list --org "$O" --name iot --json | jq -r '.[0].id')
docker exec -e INFLUX_TOKEN "$C" influx v1 dbrp create --org "$O" --db externos --rp autogen --bucket-id "$EXT"
# token temporário de escrita só para o backfill (não é impresso)
W=$(docker exec -e INFLUX_TOKEN "$C" influx auth create --org "$O" --write-bucket "$EXT" \
      --description ana-backfill-local --json | jq -r '.token')
```

O backfill roda na imagem do worker. `ANA_HIDRO_USER`/`ANA_HIDRO_PASS` vêm do **ambiente** (exportados
a partir de um arquivo 600 seu), nunca da linha de comando; o env-file é temporário (`mktemp` cria 600):

```bash
docker build -q -t sentinela-worker:dev worker
E=$(mktemp)
printf '%s\n' INFLUX_URL=http://127.0.0.1:8086 "INFLUX_ORG=$O" "INFLUX_WORKER_TOKEN=$W" ANA_SOURCE=hidrowebservice \
  "ANA_HIDRO_USER=$ANA_HIDRO_USER" "ANA_HIDRO_PASS=$ANA_HIDRO_PASS" PG_WORKER_DSN=nao-usado > "$E"
docker run --rm --network host --env-file "$E" sentinela-worker:dev python -m sentinela_worker backfill-ana --start 2026-05-01
shred -u "$E"; unset W
# depois: apagar o token temporário (influx auth list --json | jq ... "ana-backfill-local", auth delete --id)
```

Por fim, o `INFLUXDB_READ_TOKEN` do `.env.local` precisa ler **`iot` e `externos`** (o token de leitura padrão
só lê `iot`; sem `externos` a consulta `ana` devolve erro de autorização): crie outro com
`influx auth create --org "$O" --read-bucket "$IOT" --read-bucket "$EXT" --description sentinela-frontend-read`
e troque o valor no `.env.local` (faça cópia do arquivo antes).

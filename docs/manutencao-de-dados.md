# Manutenção dos dados (a cada mês)

A política de privacidade promete guardar estatísticas e registros de acesso **por até 12 meses**.
O Umami não apaga nada sozinho, então é preciso apagar o que for mais antigo que isso.

## 1. Estatísticas do Umami (na VPS)

Os comandos abaixo valem para a instalação padrão do Umami com PostgreSQL em Docker (serviço `db`,
usuário e banco `umami`). Confira os nomes no `docker-compose.yml` de `/opt/umami` antes de rodar.

Primeiro, faça uma cópia de segurança:

```bash
cd /opt/umami
docker compose exec -T db pg_dump -U umami umami > ~/umami-backup-$(date +%F).sql
```

Depois, apague o que tiver mais de 12 meses:

```bash
docker compose exec -T db psql -U umami umami <<'SQL'
DELETE FROM event_data    WHERE created_at < now() - interval '12 months';
DELETE FROM session_data  WHERE created_at < now() - interval '12 months';
DELETE FROM website_event WHERE created_at < now() - interval '12 months';
DELETE FROM session s WHERE s.created_at < now() - interval '12 months'
  AND NOT EXISTS (SELECT 1 FROM website_event e WHERE e.session_id = s.session_id);
SQL
```

Se algum comando reclamar de tabela ou coluna inexistente, a versão do Umami usa outros nomes:
liste as tabelas com `docker compose exec db psql -U umami umami -c '\dt'` e ajuste.
Apague a cópia de segurança depois de conferir que está tudo certo, para não guardar dados além do prazo.

## 2. Registros de acesso do Nginx (na VPS)

Veja por quanto tempo os logs ficam guardados:

```bash
cat /etc/logrotate.d/nginx
```

O número depois de `rotate` é quantas rotações são mantidas (com `daily`, são dias; com `weekly`, semanas).
Qualquer valor até 12 meses está de acordo com a política. A instalação padrão costuma guardar bem menos.

## 3. Logs do container do jogo

O container do SQL Planet não grava log de acesso (`access_log off` no `nginx.conf`). Logs antigos, de antes
dessa mudança, são descartados ao recriar o container:

```bash
cd /root/sql-planet && docker compose down && docker compose up -d --build
```

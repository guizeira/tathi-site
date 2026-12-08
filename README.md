# tathi-site

Static site for Dra Tathiana Moraes (speech therapist), served by nginx in Docker behind Cloudflare.

## Layout

```
site/                 # web root (HTML, CSS, JS, self-hosted fonts and images)
nginx/                # nginx server config and security headers
design/               # original Claude Design export (reference only, not served)
Dockerfile            # nginx-unprivileged (non-root, port 8080)
docker-compose.yml
```

No build step: edit files under `site/` and rebuild the image.

## Run

```sh
docker compose up -d --build
curl -s localhost/healthz
```

The container listens on 8080 and is published on host port 80.

## Behind Cloudflare

- Proxy the DNS record (orange cloud) and set SSL/TLS to **Full** or **Full (strict)** with a Cloudflare Origin
  Certificate; **Flexible** leaves the CF → origin hop in plain HTTP.
- Allow inbound 80/443 on the VM only from Cloudflare ranges (https://www.cloudflare.com/ips/), otherwise the
  origin can be hit directly, bypassing WAF/cache.
- Alternative with no open ports: Cloudflare Tunnel (`cloudflared`) pointing to `http://localhost:80`.
- HSTS is expected to be set at Cloudflare (Edge Certificates), not in nginx.

## Content TODO

- Clinic address in the contact section (`site/index.html`, marked with `TODO`).
- "há 11 anos dedicada ao desenvolvimento infantil" is a fixed number and will get stale.

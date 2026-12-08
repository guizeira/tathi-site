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
curl -s localhost:8080/healthz
```

The container listens on 8080, published only on `127.0.0.1:8080` for local checks. Public traffic goes through
the existing Traefik (`/root/prod`) on the external `prod_app_network` network, routed by Docker labels to
`https://tathiana-fonseca.gfonseca.site` (TLS via the `le` cert resolver).

## Behind Cloudflare

- Proxy the DNS record (orange cloud) and set SSL/TLS to **Full (strict)**; Traefik serves a Let's Encrypt cert.
- Allow inbound 80/443 on the VM (Traefik) only from Cloudflare ranges (https://www.cloudflare.com/ips/),
  otherwise the origin can be hit directly, bypassing WAF/cache.
- HSTS is expected to be set at Cloudflare (Edge Certificates), not in nginx.

## Content TODO

- Clinic address in the contact section (`site/index.html`, marked with `TODO`).
- "há 11 anos dedicada ao desenvolvimento infantil" is a fixed number and will get stale.

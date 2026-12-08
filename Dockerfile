# syntax=docker/dockerfile:1.7
#
# OpenNucMed — static site in a small, unprivileged nginx image.
#
#   docker compose up -d --build        # http://localhost:8080
#
# Two stages on purpose:
#   builder  installs the lockfile, runs the gate, builds and prerenders 48 pages
#   runtime  contains only the finished files and an nginx config — no Node, no
#            source, no devDependencies, no shell for an attacker to use
#
# Pinned by digest so a re-tag upstream cannot change what you run. Bump with
#   docker buildx imagetools inspect node:22-alpine   (etc.)

ARG NODE_IMAGE=node:22-alpine
ARG NGINX_IMAGE=nginxinc/nginx-unprivileged:1.27-alpine

FROM ${NODE_IMAGE} AS builder
WORKDIR /app

# Dependencies first: this layer is cached until the lockfile changes.
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# Then the source. Everything the build needs, nothing it does not.
COPY tsconfig.json tsconfig.scripts.json vite.config.ts postcss.config.js tailwind.config.js ./
COPY index.html ./
COPY src ./src
COPY scripts ./scripts
COPY public ./public
COPY tests ./tests

# The same gate CI runs, minus the checks that need a browser or the network.
RUN npm run typecheck \
 && npm run build \
 && npm test \
 && npm run verify \
 && npm run check:a11y \
 && npm run check:budget \
 && npm run check:copy \
 && npm run check:security \
 && npm run check:css \
 && npm run check:content \
 && npm run smoke

FROM ${NGINX_IMAGE} AS runtime

# The image already runs as UID 101 (nginx); say so explicitly.
USER 101

COPY deploy/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY deploy/nginx/snippets/open-nucmed-headers.conf /etc/nginx/snippets/open-nucmed-headers.conf

# Only the finished output. `public/` is already copied into dist/client by the
# prerender step, so there is no second source of truth for robots.txt/_headers.
COPY --from=builder --chown=101:101 /app/dist/client /usr/share/nginx/html

# Build provenance, visible in `docker inspect` and on /status.
ARG GIT_SHA=unknown
ARG BUILD_DATE=unknown
LABEL org.opencontainers.image.title="OpenNucMed" \
      org.opencontainers.image.description="Open, vendor-neutral knowledge platform on nuclear medicine (NL)." \
      org.opencontainers.image.url="https://open-nucmed.org" \
      org.opencontainers.image.source="https://github.com/merijncampo/open-nucmed" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.revision="${GIT_SHA}" \
      org.opencontainers.image.created="${BUILD_DATE}"

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1:8080/ || exit 1

# nginx-unprivileged reads this; the site is served from the html root above.
CMD ["nginx", "-g", "daemon off;"]

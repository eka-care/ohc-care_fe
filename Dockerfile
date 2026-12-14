#build-stage
FROM --platform=$BUILDPLATFORM node:24-bookworm-slim as build-stage

WORKDIR /app

ENV NODE_OPTIONS="--max-old-space-size=4096"

RUN apt-get update && apt-get install -y git

COPY package.json package-lock.json ./

RUN npm install --ignore-scripts

COPY . .

RUN npm run postinstall

RUN npm run build


#plugs-stage
FROM --platform=$BUILDPLATFORM node:24-bookworm-slim as plugs-stage

RUN apt-get update && apt-get install -y git

ARG VITE_VAARTA_URL="https://vtt1.nha.gov.in/"
ARG CARE_ABDM_REPO="https://github.com/ohcnetwork/care-abdm.git"
# Keep in step with the abdm pin in ohc-be-care's plug_config.py.
ARG CARE_ABDM_SHA="969a27839c02baeee319de1c07f1f93ef145b959"

WORKDIR /plugs/care_vaarta

COPY apps/care_vaarta ./

RUN npm ci --ignore-scripts && npm run build -- --base=/plugs/care_vaarta/

WORKDIR /plugs/care_abdm

RUN git init -q . \
  && git fetch -q --depth 1 "$CARE_ABDM_REPO" "$CARE_ABDM_SHA" \
  && git checkout -q FETCH_HEAD

WORKDIR /plugs/care_abdm/frontend

RUN npm ci --ignore-scripts && npm run build


#production-stage
FROM nginx:stable-alpine as production-stage

COPY --from=build-stage /app/build /usr/share/nginx/html

# Enabled per deployment with REACT_ENABLED_APPS, e.g.
# eka-care/care_vaarta@/plugs/care_vaarta/assets/remoteEntry.js
COPY --from=plugs-stage /plugs/care_vaarta/dist /usr/share/nginx/html/plugs/care_vaarta
COPY --from=plugs-stage /plugs/care_abdm/frontend/dist /usr/share/nginx/html/plugs/care_abdm_fe

COPY ./nginx/nginx.conf /etc/nginx/conf.d/default.conf

# Writes REACT_* env vars to runtime-env.js on container start, so they can be
# changed without rebuilding the image.
COPY --chmod=0755 ./nginx/runtime-env.sh /docker-entrypoint.d/40-care-runtime-env.sh

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

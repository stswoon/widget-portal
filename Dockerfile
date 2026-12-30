FROM node:22.22.0-alpine3.23 AS builder
WORKDIR /app
COPY . .
RUN npm ci
RUN npm run install:all
RUN npm run build:all

FROM node:22.22.0-alpine3.23
WORKDIR /app
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/portal/.next/standalone ./portal
COPY --from=builder /app/portal/start-portal.cjs ./portal/start-portal.cjs
COPY --from=builder /app/cms ./cms
COPY --from=builder /app/data-service ./data-service
COPY --from=builder /app/cms-adapter ./cms-adapter
EXPOSE 3400
EXPOSE 3401
EXPOSE 3402
EXPOSE 3403
ENV PORT=3400
ENV HOSTNAME=0.0.0.0

CMD npm run start:all

# docker build . -t widget-portal:v1
# docker run --rm --name widget-portal-container -p 8200:3400 -p 8201:3401 -p 8202:3402 -p 8203:3403 -e PORT=3100 -e HOSTNAME=0.0.0.0 -m 2048m widget-portal:v1
# docker run --rm --name widget-portal-container -p 8200:3400 -p 8201:3401 -p 8202:3402 -p 8203:3403 -m 2048m widget-portal:v1
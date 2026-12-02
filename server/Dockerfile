# ---------- build: compila TypeScript -> JavaScript ----------
FROM node:26-bookworm-slim AS build
WORKDIR /app
COPY package*.json .npmrc ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# ---------- runtime: só dependências de produção ----------
FROM node:26-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
# Em produção o banco é PostgreSQL (DB_CLIENT=pg), definido por variáveis de ambiente.
ENV DB_CLIENT=pg
COPY package*.json .npmrc ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
EXPOSE 3333
USER node
CMD ["node", "dist/server.js"]

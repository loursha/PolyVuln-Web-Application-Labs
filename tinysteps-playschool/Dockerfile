FROM node:18-alpine AS client
WORKDIR /client
COPY client/package*.json ./
RUN npm ci --no-audit --no-fund
COPY client/ .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache openssl bind-tools
COPY server/package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY server/ .
COPY --from=client /client/dist ./public
ENV NODE_ENV=production PORT=8080 HTTPS_PORT=443
EXPOSE 8080 443
CMD ["node", "src/index.js"]

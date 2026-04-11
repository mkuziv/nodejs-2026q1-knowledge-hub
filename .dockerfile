# ---------- BUILD STAGE ----------
FROM node:24 AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build


# ---------- PRODUCTION STAGE ----------
FROM node:24-alpine

WORKDIR /app

COPY --from=build /app/dist ./dist
COPY package*.json ./

RUN npm ci --omit=dev

ENV NODE_ENV=production

EXPOSE 4000

CMD ["node", "dist/main.js"]
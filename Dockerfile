# -----------------------------------------------------
# Base
# -----------------------------------------------------
FROM node:24.15.0-alpine AS base

WORKDIR /app

RUN corepack enable


# -----------------------------------------------------
# Dependencies
# -----------------------------------------------------
FROM base AS dependencies

COPY package.json yarn.lock .yarnrc.yml ./

RUN yarn install --immutable


# -----------------------------------------------------
# Development
# -----------------------------------------------------
FROM base AS development

ENV NODE_ENV=development

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

EXPOSE 3000

CMD ["yarn", "start:dev"]


# -----------------------------------------------------
# Build
# -----------------------------------------------------
FROM base AS build

ENV NODE_ENV=production

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

RUN yarn build


# -----------------------------------------------------
# Production dependencies
# -----------------------------------------------------
FROM dependencies AS production-dependencies

RUN yarn workspaces focus --production


# -----------------------------------------------------
# Production
# -----------------------------------------------------
FROM base AS production

ENV NODE_ENV=production

COPY package.json ./
COPY --from=production-dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

EXPOSE 3000

USER node

CMD ["node", "dist/src/main.js"]

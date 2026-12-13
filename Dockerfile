FROM node:22-slim

WORKDIR /app
ENV NODE_ENV=production

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN corepack enable && corepack pnpm install --frozen-lockfile

COPY . .
RUN corepack pnpm build

ENV PORT=3000
EXPOSE 3000
CMD ["corepack", "pnpm", "start"]

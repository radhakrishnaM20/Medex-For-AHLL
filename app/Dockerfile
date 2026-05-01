# 1. Install dependencies only when needed
FROM node:18-alpine AS deps
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat
RUN apk add git

WORKDIR /app
COPY package.json ./
RUN npm install --force --omit=dev

RUN npm install typescript

# 2. Rebuild the source code only when needed
FROM node:16-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN rm -f .env.local
RUN touch .env.local

RUN echo NEXT_PUBLIC_AUTH0_CLIENT_ID=5wyD5wixfo25evVW5PEpkJGrL3AFlOsI >> .env.local
RUN echo NEXT_PUBLIC_AUTH0_DOMAIN=auth.sandbox.medeintegra.dev >> .env.local
RUN echo NEXT_PUBLIC_AUTH0_CONNECTION=MEDEX-PLAY-DB >> .env.local
RUN echo NEXT_PUBLIC_MEDEX_AUDIENCE=https://play.medeintegra.dev >> .env.local
RUN echo NEXT_PUBLIC_IAM_URI=https://medex-play-iam.web.app >> .env.local


RUN echo NEXT_PUBLIC_AUTH0_ORIGIN=https://ahll.play.medeintegra.app >> .env.local
RUN echo NEXT_PUBLIC_CHECKOUT_APP_URI=https://checkout.play.medeintegra.app >> .env.local
RUN echo NEXT_PUBLIC_EMR_APP_URI=https://play.emr.studio >> .env.local
RUN echo NEXT_PUBLIC_SCM_URI=https://onehub-scm-play.azurewebsites.net >> .env.local


RUN echo NEXT_PUBLIC_MEDEX_IAM=https://iam-ahll-play.azurewebsites.net >> .env.local
RUN echo NEXT_PUBLIC_MEDEX_IAM_MASTERS=https://masters-ahll-play.azurewebsites.net >> .env.local
RUN echo NEXT_PUBLIC_MEDEX_APOLLO=https://payments.play.medeintegra.dev >> .env.local
RUN echo NEXT_PUBLIC_ORDERS_URI=https://orders.play.medeintegra.dev >> .env.local
RUN echo NEXT_PUBLIC_BLOB_URI=https://blob.play.medeintegra.dev >> .env.local
RUN echo NEXT_PUBLIC_COMMUNICATION_URI=https://communication.play.medeintegra.dev >> .env.local
RUN echo NEXT_PUBLIC_CHECKOUT_API_URI=https://checkout.play.medeintegra.dev >> .env.local
RUN echo NEXT_PUBLIC_SCM_API_URI= https://onehub-scm-play.azurewebsites.net >> .env.local
RUN echo NEXT_PUBLIC_ONE_APOLLO_URI=https://lmsuatapi.oneapollo.com/api >> .env.local

RUN echo NEXT_PUBLIC_MERCHANT_ID=GPuff1BvjdrgN8 >> .env.local
RUN echo SHOW_PROGRESS_BAR=true >> .env.local

RUN echo NEXT_PUBLIC_NOVU_API_URI=https://novu.play.hng.one/api/novu >> .env.local
RUN echo NEXT_PUBLIC_NOVU_SOCKET_URI=https://novu.play.hng.one >> .env.local
RUN echo NEXT_PUBLIC_NOVU_APPLICATION_IDENTIFIER=d1G9XH7kjT_G >> .env.local
RUN echo NEXT_PUBLIC_SCM_API_URI = https://onehub-scm-play.azurewebsites.net >> .env.local
RUN echo NEXT_PUBLIC_EMR_RESOURCE_API_URI = https://emradmin.ahll.test.hng.one/api >> .env.local
RUN echo NEXT_PUBLIC_GENERATEBARCODEBYSAMPLETYPE=true >> .env.local
RUN echo NEXT_PUBLIC_HASURA_URI= https://ahllreports.hng.co.in >> .env.local
RUN echo NEXT_PUBLIC_IS_PROHEALTH_ENABLED=1 >> .env.local
RUN echo NEXT_PUBLIC_BARCODE_PRINTER_URL=http://localhost:5050/api/device/GetPrintXpml >> .env.local
RUN echo NEXT_PUBLIC_DENTAL_EMR_URI=https://emr.franchise.uat.ahll.one/emrdental >> .env.local
RUN echo NEXT_PUBLIC_CARECONSOLE_EMR_APP_URI=https://demo.console.care >> .env.local
RUN npm run-script build

# 3. Production image, copy all the files and run next
FROM node:16-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# You only need to copy next.config.js if you are NOT using the default configuration
# COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json

# Automatically leverage output traces to reduce image size 
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]

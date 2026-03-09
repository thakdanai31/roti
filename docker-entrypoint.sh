#!/bin/sh
echo "Running Prisma db push..."
node ./node_modules/prisma/build/index.js db push --skip-generate --accept-data-loss
echo "Seeding database..."
node ./prisma/seed.js || echo "Seeding skipped or failed"
echo "Starting Next.js..."
node server.js

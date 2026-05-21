#!/bin/bash
set -e

echo "Installing dependencies..."
npm install --omit=dev

echo "Building app..."
npm run build

echo "Starting with PM2..."
pm2 start ecosystem.config.cjs

echo ""
echo "Math Problem Printer is running on port 3008"
echo "Use 'pm2 logs math-problem-printer' to view logs"
echo "Use 'pm2 restart math-problem-printer' to restart"
echo "Use 'pm2 stop math-problem-printer' to stop"

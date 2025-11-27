#!/usr/bin/env node

import { CLI } from './cli.js';

async function main() {
  try {
    const cli = new CLI();
    await cli.run();
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

main();

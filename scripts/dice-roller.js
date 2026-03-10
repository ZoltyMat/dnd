#!/usr/bin/env node

/**
 * Deterministic Dice Roller
 * Provides verifiable, logged dice rolls for D&D sessions
 * 
 * Usage:
 *   node dice-roller.js 2d6+4
 *   node dice-roller.js 1d20 --advantage
 *   node dice-roller.js 1d20 --disadvantage
 */

import fs from 'fs';
import crypto from 'crypto';

const DICE_LOG_PATH = 'rolls.jsonl';

function parseNotation(notation) {
  // Parse dice notation like "2d6+4" or "1d20"
  const match = notation.match(/^(\d+)d(\d+)([+-]\d+)?$/i);
  if (!match) {
    throw new Error(`Invalid dice notation: ${notation}`);
  }

  return {
    count: parseInt(match[1]),
    sides: parseInt(match[2]),
    modifier: match[3] ? parseInt(match[3]) : 0
  };
}

function rollDie(sides, seed = null) {
  if (seed) {
    // Deterministic roll using seed (for testing/verification)
    const hash = crypto.createHash('sha256').update(seed).digest();
    const value = hash.readUInt32BE(0) % sides + 1;
    return value;
  }
  
  // Cryptographically secure random roll
  const randomBytes = crypto.randomBytes(4);
  const value = randomBytes.readUInt32BE(0) % sides + 1;
  return value;
}

function roll(notation, options = {}) {
  const { count, sides, modifier } = parseNotation(notation);
  const rolls = [];
  
  for (let i = 0; i < count; i++) {
    rolls.push(rollDie(sides, options.seed ? `${options.seed}-${i}` : null));
  }

  let total = rolls.reduce((sum, r) => sum + r, 0) + modifier;

  // Handle advantage/disadvantage for d20 rolls
  if (sides === 20 && count === 1) {
    if (options.advantage) {
      const secondRoll = rollDie(20, options.seed ? `${options.seed}-advantage` : null);
      rolls.push(secondRoll);
      total = Math.max(rolls[0], secondRoll) + modifier;
    } else if (options.disadvantage) {
      const secondRoll = rollDie(20, options.seed ? `${options.seed}-disadvantage` : null);
      rolls.push(secondRoll);
      total = Math.min(rolls[0], secondRoll) + modifier;
    }
  }

  return { rolls, modifier, total, notation };
}

function logRoll(rollData, context = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    ...rollData,
    context
  };

  fs.appendFileSync(DICE_LOG_PATH, JSON.stringify(entry) + '\n');
  return entry;
}

function displayRoll(rollData, options = {}) {
  const { rolls, modifier, total, notation } = rollData;
  
  console.log('\n🎲 Dice Roll\n');
  console.log(`Notation: ${notation}`);
  
  if (options.advantage) {
    console.log(`Type: Advantage (take higher of ${rolls[0]} or ${rolls[1]})`);
    console.log(`Rolls: [${rolls[0]}] vs [${rolls[1]}]`);
  } else if (options.disadvantage) {
    console.log(`Type: Disadvantage (take lower of ${rolls[0]} or ${rolls[1]})`);
    console.log(`Rolls: [${rolls[0]}] vs [${rolls[1]}]`);
  } else {
    console.log(`Rolls: [${rolls.join(', ')}]`);
  }
  
  if (modifier !== 0) {
    console.log(`Modifier: ${modifier > 0 ? '+' : ''}${modifier}`);
  }
  
  console.log(`\n✨ Total: ${total}\n`);
  
  // Check for nat 20 or nat 1
  if (notation.includes('d20')) {
    const actualRoll = options.advantage || options.disadvantage 
      ? Math.max(...rolls.slice(0, 2))
      : rolls[0];
    
    if (actualRoll === 20) {
      console.log('🎉 NATURAL 20! CRITICAL HIT!\n');
    } else if (actualRoll === 1) {
      console.log('💀 NATURAL 1! CRITICAL FAIL!\n');
    }
  }
}

// CLI usage
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args.includes('--help')) {
    console.log(`
Dice Roller for D&D

Usage:
  node dice-roller.js <notation> [options]

Examples:
  node dice-roller.js 2d6+4
  node dice-roller.js 1d20 --advantage
  node dice-roller.js 1d20 --disadvantage
  node dice-roller.js 8d6 --context "Fireball damage"

Options:
  --advantage        Roll with advantage (d20 only)
  --disadvantage     Roll with disadvantage (d20 only)
  --context <text>   Add context note to log
  --seed <text>      Use deterministic seed (for testing)
  --no-log           Don't log this roll
    `);
    process.exit(0);
  }

  const notation = args[0];
  const options = {
    advantage: args.includes('--advantage'),
    disadvantage: args.includes('--disadvantage'),
    seed: args.includes('--seed') ? args[args.indexOf('--seed') + 1] : null,
    noLog: args.includes('--no-log')
  };

  const contextIndex = args.indexOf('--context');
  const context = contextIndex !== -1 ? args[contextIndex + 1] : '';

  try {
    const result = roll(notation, options);
    displayRoll(result, options);
    
    if (!options.noLog) {
      logRoll(result, { note: context });
      console.log(`📝 Roll logged to ${DICE_LOG_PATH}`);
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

export { roll, logRoll, parseNotation };

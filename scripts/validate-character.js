#!/usr/bin/env node

/**
 * Character Sheet Validator
 * Validates drakthar.md against D&D 5e rules
 */

import fs from 'fs';

const CHAR_SHEET_PATH = 'characters/party/drakthar.md';

// D&D 5e constants
const PROF_BONUS_BY_LEVEL = {
  1: 2, 2: 2, 3: 2, 4: 2,
  5: 3, 6: 3, 7: 3, 8: 3,
  9: 4, 10: 4, 11: 4, 12: 4,
  13: 5, 14: 5, 15: 5, 16: 5,
  17: 6, 18: 6, 19: 6, 20: 6
};

const XP_BY_LEVEL = {
  1: 0, 2: 300, 3: 900, 4: 2700, 5: 6500,
  6: 14000, 7: 23000, 8: 34000, 9: 48000, 10: 64000,
  11: 85000, 12: 100000, 13: 120000, 14: 140000, 15: 165000,
  16: 195000, 17: 225000, 18: 265000, 19: 305000, 20: 355000
};

const PALADIN_SPELL_SLOTS = {
  1: { 1: 0, 2: 0 },
  2: { 1: 2, 2: 0 },
  3: { 1: 3, 2: 0 },
  4: { 1: 3, 2: 0 },
  5: { 1: 4, 2: 2 },
  6: { 1: 4, 2: 2 },
  7: { 1: 4, 2: 3 },
  8: { 1: 4, 2: 3 },
  9: { 1: 4, 2: 3 },
  10: { 1: 4, 2: 3 }
};

function parseCharacterSheet() {
  if (!fs.existsSync(CHAR_SHEET_PATH)) {
    throw new Error(`Character sheet not found: ${CHAR_SHEET_PATH}`);
  }

  const content = fs.readFileSync(CHAR_SHEET_PATH, 'utf-8');
  const data = {};

  // Extract key stats using regex
  const extractTable = (pattern) => {
    const match = content.match(pattern);
    return match ? match[1].trim() : null;
  };

  const extractStat = (label) => {
    const pattern = new RegExp(`\\*\\*${label}\\*\\*\\s*\\|\\s*([^|\\n]+)`, 'i');
    return extractTable(pattern);
  };

  // Parse level and XP
  data.level = parseInt(extractStat('Level')) || 0;
  const xpMatch = content.match(/\*\*XP\*\*\s*\|\s*([\d,]+)\s*\/\s*([\d,]+)/);
  if (xpMatch) {
    data.currentXP = parseInt(xpMatch[1].replace(/,/g, ''));
    data.nextLevelXP = parseInt(xpMatch[2].replace(/,/g, ''));
  }

  // Parse HP
  const hpMatch = content.match(/\*\*Current HP\*\*\s*\|\s*(\d+)\s*\|/);
  const maxHpMatch = content.match(/\*\*Hit Points \(Max\)\*\*\s*\|\s*(\d+)/);
  if (hpMatch) data.currentHP = parseInt(hpMatch[1]);
  if (maxHpMatch) data.maxHP = parseInt(maxHpMatch[1]);

  // Parse proficiency bonus
  const profMatch = content.match(/\*\*Proficiency Bonus\*\*:\s*\+(\d+)/);
  if (profMatch) data.profBonus = parseInt(profMatch[1]);

  // Parse spell slots
  data.spellSlots = {};
  const slotPattern = /\| (\d+)(?:st|nd|rd|th) \| (\d+) \| (\d+) \|/g;
  let match;
  while ((match = slotPattern.exec(content)) !== null) {
    const level = parseInt(match[1]);
    const total = parseInt(match[2]);
    const used = parseInt(match[3]);
    data.spellSlots[level] = { total, used, remaining: total - used };
  }

  return data;
}

function validate() {
  console.log('Validating character sheet...\n');
  
  const char = parseCharacterSheet();
  let errors = [];
  let warnings = [];

  // Validate level
  if (!char.level || char.level < 1 || char.level > 20) {
    errors.push(`Invalid level: ${char.level}`);
  }

  // Validate proficiency bonus
  const expectedProf = PROF_BONUS_BY_LEVEL[char.level];
  if (char.profBonus !== expectedProf) {
    errors.push(`Proficiency bonus should be +${expectedProf} for level ${char.level}, found +${char.profBonus}`);
  }

  // Validate XP
  if (char.currentXP !== undefined && char.nextLevelXP !== undefined) {
    const expectedNextLevel = XP_BY_LEVEL[char.level + 1];
    if (char.nextLevelXP !== expectedNextLevel) {
      warnings.push(`Next level XP should be ${expectedNextLevel}, found ${char.nextLevelXP}`);
    }
    
    const minXP = XP_BY_LEVEL[char.level];
    if (char.currentXP < minXP) {
      errors.push(`XP (${char.currentXP}) is below minimum for level ${char.level} (${minXP})`);
    }
  }

  // Validate HP
  if (char.currentHP > char.maxHP) {
    errors.push(`Current HP (${char.currentHP}) exceeds max HP (${char.maxHP})`);
  }
  
  if (char.currentHP < 0) {
    warnings.push(`Character has negative HP (${char.currentHP}) — should be 0 or death saves`);
  }

  // Validate spell slots
  const expectedSlots = PALADIN_SPELL_SLOTS[char.level];
  if (expectedSlots) {
    for (const [level, expected] of Object.entries(expectedSlots)) {
      const actual = char.spellSlots[level];
      if (actual && actual.total !== expected) {
        errors.push(`Level ${level} spell slots: expected ${expected}, found ${actual.total}`);
      }
      if (actual && actual.used > actual.total) {
        errors.push(`Level ${level} spell slots: used (${actual.used}) exceeds total (${actual.total})`);
      }
    }
  }

  // Report
  if (errors.length > 0) {
    console.log('❌ ERRORS:\n');
    errors.forEach(e => console.log(`  • ${e}`));
    console.log('');
  }

  if (warnings.length > 0) {
    console.log('⚠️  WARNINGS:\n');
    warnings.forEach(w => console.log(`  • ${w}`));
    console.log('');
  }

  if (errors.length === 0 && warnings.length === 0) {
    console.log('✅ Character sheet is valid!\n');
    return true;
  }

  if (errors.length > 0) {
    console.log('Character sheet has errors.\n');
    process.exit(1);
  }

  console.log('Character sheet has warnings but is acceptable.\n');
  return true;
}

validate();

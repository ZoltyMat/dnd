import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const CHAR_SHEET_PATH = 'characters/party/drakthar.md';

test('validate-character: current character sheet should be valid', () => {
  // Run the validator on the actual character sheet
  const result = execSync('node scripts/validate-character.js', {
    encoding: 'utf-8',
    stdio: 'pipe'
  });
  
  assert.ok(result.includes('valid') || result.includes('acceptable'), 
    'Character sheet should pass validation');
});

test('validate-character: detects HP over max', async (t) => {
  const originalContent = fs.readFileSync(CHAR_SHEET_PATH, 'utf-8');
  
  t.after(() => {
    // Restore original
    fs.writeFileSync(CHAR_SHEET_PATH, originalContent);
  });
  
  // Temporarily modify HP to be invalid
  const modifiedContent = originalContent
    .replace(/\*\*Current HP\*\*\s*\|\s*\d+/, '**Current HP** | 999');
  
  fs.writeFileSync(CHAR_SHEET_PATH, modifiedContent);
  
  try {
    execSync('node scripts/validate-character.js', { stdio: 'pipe' });
    assert.fail('Should have thrown for invalid HP');
  } catch (err) {
    assert.ok(err.status === 1, 'Should exit with code 1 for errors');
  }
});

test('validate-character: detects wrong proficiency bonus', async (t) => {
  const originalContent = fs.readFileSync(CHAR_SHEET_PATH, 'utf-8');
  
  t.after(() => {
    fs.writeFileSync(CHAR_SHEET_PATH, originalContent);
  });
  
  // Level 3 should have +2 prof, change it to +5
  const modifiedContent = originalContent
    .replace(/\*\*Proficiency Bonus\*\*:\s*\+\d+/, '**Proficiency Bonus**: +5');
  
  fs.writeFileSync(CHAR_SHEET_PATH, modifiedContent);
  
  try {
    execSync('node scripts/validate-character.js', { stdio: 'pipe' });
    assert.fail('Should have thrown for invalid proficiency bonus');
  } catch (err) {
    assert.ok(err.status === 1, 'Should exit with code 1');
  }
});

test('validate-character: detects spell slot overuse', async (t) => {
  const originalContent = fs.readFileSync(CHAR_SHEET_PATH, 'utf-8');
  
  t.after(() => {
    fs.writeFileSync(CHAR_SHEET_PATH, originalContent);
  });
  
  // Set used spell slots > total
  const modifiedContent = originalContent
    .replace(/\| 1st \| (\d+) \| \d+/, '| 1st | 4 | 10');
  
  fs.writeFileSync(CHAR_SHEET_PATH, modifiedContent);
  
  try {
    execSync('node scripts/validate-character.js', { stdio: 'pipe' });
    assert.fail('Should have thrown for spell slot overuse');
  } catch (err) {
    assert.ok(err.status === 1, 'Should exit with code 1');
  }
});

test('validate-character: character sheet file exists', () => {
  assert.ok(fs.existsSync(CHAR_SHEET_PATH), 
    `Character sheet should exist at ${CHAR_SHEET_PATH}`);
});

test('validate-character: character sheet has required sections', () => {
  const content = fs.readFileSync(CHAR_SHEET_PATH, 'utf-8');
  
  const requiredSections = [
    'Level',
    'Hit Points',
    'Proficiency Bonus',
    'Spell Slots',
    'Ability Scores'
  ];
  
  requiredSections.forEach(section => {
    assert.ok(content.includes(section), 
      `Character sheet should contain "${section}" section`);
  });
});

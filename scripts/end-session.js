#!/usr/bin/env node

/**
 * End Session Script
 * Automates the session-ending workflow:
 * 1. Validates character sheet
 * 2. Checks that memory files were updated
 * 3. Creates session log
 * 4. Commits with proper format
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question) {
  return new Promise(resolve => rl.question(question, resolve));
}

async function main() {
  console.log('🎲 Ending D&D Session\n');

  // Get current session number
  const sessionFiles = fs.readdirSync('sessions')
    .filter(f => f.match(/^session-\d{3}/))
    .sort();
  
  const lastSession = sessionFiles.length > 0 
    ? parseInt(sessionFiles[sessionFiles.length - 1].match(/\d{3}/)[0])
    : 0;
  
  const nextSession = lastSession + 1;
  const nextSessionNum = String(nextSession).padStart(3, '0');

  console.log(`Last session: ${lastSession}`);
  console.log(`Next session: ${nextSession}\n`);

  // Check if there are uncommitted changes
  const gitStatus = execSync('git status --porcelain', { encoding: 'utf-8' });
  
  if (gitStatus.trim() === '') {
    console.log('⚠️  No changes detected. Did you forget to update files?');
    const proceed = await ask('Continue anyway? (y/n): ');
    if (proceed.toLowerCase() !== 'y') {
      console.log('Aborted.');
      rl.close();
      return;
    }
  }

  // Validate character sheet
  console.log('\n✓ Validating character sheet...');
  try {
    execSync('node scripts/validate-character.js', { stdio: 'inherit' });
    console.log('✓ Character sheet valid\n');
  } catch (err) {
    console.error('✗ Character sheet validation failed');
    const proceed = await ask('Continue anyway? (y/n): ');
    if (proceed.toLowerCase() !== 'y') {
      console.log('Aborted. Fix character sheet first.');
      rl.close();
      return;
    }
  }

  // Check that key files were modified
  const modifiedFiles = gitStatus.split('\n').map(line => line.trim().split(/\s+/)[1]);
  const requiredFiles = [
    'memory/recent-events.md',
    'memory/world-state.md',
    'characters/party/drakthar.md'
  ];

  const missingUpdates = requiredFiles.filter(f => !modifiedFiles.includes(f));
  if (missingUpdates.length > 0) {
    console.log(`⚠️  These files should probably be updated:\n  ${missingUpdates.join('\n  ')}\n`);
  }

  // Get session summary
  const summary = await ask(`Session ${nextSession} summary (one line): `);
  if (!summary.trim()) {
    console.log('✗ Summary cannot be empty');
    rl.close();
    return;
  }

  // Check if session log exists
  const sessionSlug = summary.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .substring(0, 40);
  
  const sessionLogPath = `sessions/session-${nextSessionNum}-${sessionSlug}.md`;
  
  if (!fs.existsSync(sessionLogPath)) {
    console.log(`\n⚠️  Session log not found: ${sessionLogPath}`);
    console.log('The DM should have created this file during session end.');
    const create = await ask('Create empty template? (y/n): ');
    
    if (create.toLowerCase() === 'y') {
      const template = `# Session ${nextSession}: ${summary}

**Date**: ${new Date().toISOString().split('T')[0]}  
**XP Gained**: (fill in)  
**Location**: (fill in)

---

## Summary

(Fill in full narrative recap)

---

## Key Events

- (event 1)
- (event 2)

## NPCs Encountered

- (NPC 1)

## Loot/Items

- (item 1)

## Next Steps

- (what happens next)
`;
      fs.writeFileSync(sessionLogPath, template);
      console.log(`✓ Created ${sessionLogPath}`);
    }
  }

  // Stage all changes
  execSync('git add -A');

  // Commit
  const commitMsg = `Session ${nextSession}: ${summary}`;
  console.log(`\n📝 Committing: "${commitMsg}"`);
  
  try {
    execSync(`git commit -m "${commitMsg}"`, { stdio: 'inherit' });
    console.log('\n✓ Session committed');
  } catch (err) {
    console.error('✗ Commit failed');
    rl.close();
    return;
  }

  // Push?
  const push = await ask('\nPush to remote? (y/n): ');
  if (push.toLowerCase() === 'y') {
    try {
      execSync('git push', { stdio: 'inherit' });
      console.log('✓ Pushed to remote');
    } catch (err) {
      console.error('✗ Push failed');
    }
  }

  console.log('\n🎲 Session saved successfully!\n');
  rl.close();
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

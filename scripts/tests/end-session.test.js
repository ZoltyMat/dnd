import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import { execSync } from 'child_process';

test('end-session: required memory files exist', () => {
  const requiredFiles = [
    'memory/recent-events.md',
    'memory/world-state.md',
    'memory/lessons-learned.md'
  ];
  
  requiredFiles.forEach(file => {
    assert.ok(fs.existsSync(file), `Required memory file ${file} should exist`);
  });
});

test('end-session: session logs are numbered sequentially', () => {
  const sessionFiles = fs.readdirSync('sessions')
    .filter(f => f.match(/^session-\d{3}/))
    .sort();
  
  let expectedNum = 0;
  let gaps = [];
  
  sessionFiles.forEach(file => {
    const num = parseInt(file.match(/\d{3}/)[0]);
    if (num !== expectedNum) {
      gaps.push({ expected: expectedNum, found: num });
    }
    expectedNum = num + 1;
  });
  
  assert.equal(gaps.length, 0, 
    `Session numbering has gaps: ${JSON.stringify(gaps)}`);
});

test('end-session: session log format is valid', () => {
  const sessionFiles = fs.readdirSync('sessions')
    .filter(f => f.match(/^session-\d{3}.*\.md$/))
    .sort();
  
  if (sessionFiles.length === 0) {
    // Only prologue exists, skip
    return;
  }
  
  sessionFiles.forEach(file => {
    const content = fs.readFileSync(`sessions/${file}`, 'utf-8');
    
    // Should be a markdown file with a title
    assert.ok(content.includes('#'), `${file} should have markdown headers`);
    
    // Should match naming convention
    assert.ok(file.match(/^session-\d{3}-[a-z0-9-]+\.md$/), 
      `${file} should follow naming convention session-NNN-slug.md`);
  });
});

test('end-session: git repository is initialized', () => {
  assert.ok(fs.existsSync('.git'), 'Should be a git repository');
});

test('end-session: all required directories exist', () => {
  const requiredDirs = [
    'characters/party',
    'memory',
    'sessions',
    'scripts',
    '.github/workflows'
  ];
  
  requiredDirs.forEach(dir => {
    assert.ok(fs.existsSync(dir), `Directory ${dir} should exist`);
  });
});

test('end-session: character sheet exists and is readable', () => {
  const charSheet = 'characters/party/drakthar.md';
  assert.ok(fs.existsSync(charSheet), 'Character sheet should exist');
  
  const content = fs.readFileSync(charSheet, 'utf-8');
  assert.ok(content.length > 0, 'Character sheet should not be empty');
});

test('end-session: memory files are not empty', () => {
  const memoryFiles = [
    'memory/recent-events.md',
    'memory/world-state.md',
    'memory/lessons-learned.md'
  ];
  
  memoryFiles.forEach(file => {
    const content = fs.readFileSync(file, 'utf-8');
    assert.ok(content.length > 50, 
      `${file} should have substantial content (found ${content.length} chars)`);
  });
});

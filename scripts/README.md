# Campaign Scripts

Automation and validation tools for the Asverra D&D campaign.

## Scripts

### `end-session.js`

Automates the session-ending workflow.

**Usage:**
```bash
node scripts/end-session.js
```

**What it does:**
1. Validates the character sheet
2. Checks that memory files were updated
3. Prompts for session summary
4. Creates/verifies session log exists
5. Commits changes with proper format
6. Optionally pushes to remote

**Before running:**
- Update `memory/recent-events.md`
- Update `memory/world-state.md`
- Update `memory/lessons-learned.md`
- Update `characters/party/drakthar.md` (HP, spell slots, XP, etc.)
- Create session log in `sessions/session-XXX-slug.md`

---

### `validate-character.js`

Validates Drak'Thar's character sheet against D&D 5e rules.

**Usage:**
```bash
node scripts/validate-character.js
```

**Checks:**
- Level and proficiency bonus match
- XP is correct for current level
- HP is within valid range (0 to max)
- Spell slots match Paladin spell progression
- Spell slot usage doesn't exceed available slots

**Exit codes:**
- `0` = Valid (or warnings only)
- `1` = Errors found

---

### `dice-roller.js`

Cryptographically secure dice roller with audit logging.

**Usage:**
```bash
# Basic roll
node scripts/dice-roller.js 2d6+4

# Advantage (d20 only)
node scripts/dice-roller.js 1d20 --advantage

# Disadvantage (d20 only)
node scripts/dice-roller.js 1d20 --disadvantage

# With context note
node scripts/dice-roller.js 8d6 --context "Fireball damage"

# Deterministic (for testing)
node scripts/dice-roller.js 1d20 --seed test123

# Don't log
node scripts/dice-roller.js 1d4 --no-log
```

**Features:**
- Cryptographically secure random number generation
- Automatic advantage/disadvantage handling
- Natural 20/1 detection
- Audit log (all rolls saved to `rolls.jsonl`)
- Deterministic mode for testing/verification

**Roll log format** (`rolls.jsonl`):
```json
{"timestamp":"2026-03-10T05:15:23.456Z","rolls":[4,6],"modifier":3,"total":13,"notation":"2d6+3","context":{"note":"Attack roll"}}
```

---

## CI/CD

### GitHub Actions Workflow

`.github/workflows/validate.yml` runs on every push and validates:

✅ Character sheet rules compliance  
✅ Session numbering (no gaps)  
✅ Memory files exist  
✅ MCP server builds successfully  
⚠️ TODO/FIXME markers (warning only)

**Status badge:**
```markdown
![Campaign Validation](https://github.com/YOUR_USERNAME/dnd/actions/workflows/validate.yml/badge.svg)
```

---

## File Structure

```
scripts/
├── README.md                 # This file
├── end-session.js           # Session management workflow
├── validate-character.js    # Character sheet validator
└── dice-roller.js           # Dice rolling with audit log

.github/workflows/
└── validate.yml             # CI validation workflow

rolls.jsonl                  # Dice roll audit log (auto-created)
```

---

## Best Practices

### Session Workflow

**Start of session:**
1. `git pull` to sync latest campaign state
2. Copy contents of `prompts/start-session.md` into Copilot Chat
3. Play!

**During session:**
- Use `node scripts/dice-roller.js <notation>` for all rolls
- Update character sheet as you go (HP, spell slots, etc.)

**End of session:**
1. Copilot updates all memory files (paste `prompts/end-session.md`)
2. Run `node scripts/end-session.js`
3. Script handles commit + push

### Checkpoint System

To create a manual checkpoint before a risky decision:

```bash
git tag -a checkpoint-session-002-preboss \
  -m "Before Vord fight - HP: 32/32"
```

To rollback:
```bash
git reset --hard checkpoint-session-002-preboss
```

### Validation

Validate character sheet anytime:
```bash
node scripts/validate-character.js
```

CI automatically validates on every commit.

---

## Troubleshooting

### "Character sheet validation failed"

Check the error messages and fix:
- HP out of range → update current HP
- Wrong spell slots → check Paladin table at level N
- XP mismatch → verify XP total vs level

### "Session numbering gap detected"

You probably deleted or renamed a session file. Sessions should be numbered sequentially: `session-000`, `session-001`, `session-002`, etc.

### "MCP server build failed"

```bash
cd mcp-servers/dnd-mcp
npm install
npm run build
```

Check for TypeScript errors in the MCP server code.

---

## Future Enhancements

Planned improvements (see main README):

- Web UI with Piper TTS integration
- Automated session summarization
- Character sheet as JSON export
- Multi-player support
- Visual map/token system

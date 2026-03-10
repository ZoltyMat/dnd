# Changelog

All notable changes to the Asverra D&D campaign repository.

---

## [Unreleased] - 2026-03-10

### ✨ Added - GOOD Tier Automation

**Session Management**
- Added `scripts/end-session.js` — automated session-ending workflow
- Interactive prompts for session summary
- Automatic validation before commit
- Proper git commit formatting
- Optional push to remote

**Character Validation**
- Added `scripts/validate-character.js` — D&D 5e rules validator
- Checks level/proficiency bonus alignment
- Validates XP for current level
- Verifies HP within valid range
- Validates Paladin spell slot progression
- Detects spell slot overuse

**Dice Rolling**
- Added `scripts/dice-roller.js` — cryptographically secure dice roller
- Audit logging to `rolls.jsonl`
- Advantage/disadvantage support for d20 rolls
- Context notes for roll history
- Natural 20/1 detection
- Deterministic mode for testing

**CI/CD**
- Added `.github/workflows/validate.yml` — GitHub Actions validation
- Auto-validates character sheet on every commit
- Checks session numbering for gaps
- Verifies memory files exist
- Validates MCP server builds
- Detects TODO/FIXME markers

**Portability**
- Updated `.vscode/mcp.json` to use `${workspaceFolder}` variable
- Removed hardcoded absolute paths
- Repository now portable across machines

**Documentation**
- Added `scripts/README.md` — comprehensive script documentation
- Updated main README with automation workflow
- Added usage examples for all scripts
- Documented CI/CD workflow

### 🔧 Changed

- **Session workflow** now uses automated script instead of manual commit
- **Dice rolling** now logged by default (opt-out with `--no-log`)
- **Character sheet** validation runs automatically in CI

### 📋 Roadmap

**BETTER Tier** (Next Phase):
- Piper TTS deployment to k3s cluster
- Next.js web UI for browser-based play
- API bridge for OpenAI/Claude integration
- Session export (PDF/Markdown)
- Web Speech API fallback

**BEST Tier** (Future):
- Coqui XTTS voice cloning
- Branching/checkpoint system UI
- Multiplayer support
- Visual map integration
- Mobile app (PWA)
- Advanced knowledge graph queries
- Analytics dashboard

---

## [Session 000] - 2026-03-01

### Added
- Initial campaign setup
- Drak'Thar character sheet
- World lore and geography
- Faction system
- Prologue session log
- MCP server integration

---

## Format

This changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) format.

**Change categories:**
- `Added` for new features
- `Changed` for changes in existing functionality
- `Deprecated` for soon-to-be removed features
- `Removed` for removed features
- `Fixed` for bug fixes
- `Security` for vulnerability fixes

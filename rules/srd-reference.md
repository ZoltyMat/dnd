# D&D 5e SRD — Quick Reference

*Key rules for Drak'Thar's campaign. Source: SRD 5.1 (CC BY 4.0). Full API: https://api.open5e.com/v1/*

---

## The Core Mechanic

Roll a d20 + relevant modifier. Compare to DC or opponent's roll.
- **Attack rolls**: d20 + ability modifier + proficiency (if proficient) vs. target AC
- **Saving throws**: d20 + ability modifier + proficiency (if proficient) vs. DC
- **Ability checks**: d20 + ability modifier + proficiency (if proficient with the skill) vs. DC

---

## Action Economy (Per Turn)

| Action Type | What You Get |
|-------------|--------------|
| **Action** | Attack, Cast a Spell, Dash, Disengage, Dodge, Help, Hide, Ready, Search, Use Object |
| **Bonus Action** | Only if a feature grants one (Vow of Enmity, Hunter's Mark, etc.) |
| **Reaction** | Only once per round; triggered by specific circumstances (Opportunity Attack, Hellish Rebuke, etc.) |
| **Free** | Speak briefly, drop an item, interact with one object |
| **Movement** | Up to speed (30 ft) — can split before/after action |

---

## Conditions Summary

| Condition | Key Effects |
|-----------|-------------|
| **Blinded** | Auto-fail sight checks; attacks against you have advantage; your attacks have disadvantage |
| **Charmed** | Can't attack charmer; charmer has advantage on social checks |
| **Frightened** | Disadvantage on ability checks and attacks while source of fear is in sight; can't willingly move closer |
| **Grappled** | Speed = 0 |
| **Incapacitated** | Can't take actions or reactions |
| **Paralyzed** | Incapacitated + can't move or speak; auto-fail STR/DEX saves; attacks within 5 ft are crits |
| **Poisoned** | Disadvantage on attack rolls and ability checks |
| **Prone** | Attacks against you: melee has advantage, ranged has disadvantage; your attacks have disadvantage; costs half movement to stand |
| **Restrained** | Speed = 0; attack rolls against you have advantage; your attacks have disadvantage; DEX saves at disadvantage |
| **Stunned** | Incapacitated; auto-fail STR/DEX saves; attacks against you have advantage |
| **Unconscious** | Incapacitated + prone; auto-fail STR/DEX saves; attacks have advantage; hits from within 5 ft are crits |

---

## Surprise

If a creature is surprised at the start of combat:
- They can't move or take actions on their **first turn**
- They can't take reactions until their first turn ends
- Roll their initiative normally — they just waste it

---

## Opportunity Attacks

Triggered when a **hostile creature you can see** leaves your reach. You use your **reaction** to make **one melee weapon attack** against them.

---

## Grappling

Use an **Attack action** to make a grapple attempt (replaces one attack). The target makes a **STR or DEX save (your choice)** vs. your **STR (Athletics) check**. On success: target is **grappled** (speed 0). Target can escape on their turn with another contested check.

---

## Cover

| Cover Type | AC Bonus | DEX Save Bonus |
|-----------|---------|----------------|
| Half cover | +2 | +2 |
| Three-quarters cover | +5 | +5 |
| Full cover | Not targeted | — |

---

## Concentration

- Only one concentration spell at a time
- Taking damage: CON save, DC = max(10, half damage taken) or lose concentration
- Incapacitated or killed: concentration ends
- Voluntarily end: free, any time on your turn

---

## Death Saving Throws (Under Gritty House Rules)

When HP drops to 0: roll d20 at start of each of your turns.
- **10 or higher**: Success
- **9 or lower**: Failure
- **Three successes**: Stabilize at 0 HP (still unconscious)
- **Three failures**: Dead
- **Nat 20**: Regain 1 HP immediately, regain consciousness
- **Nat 1**: Counts as two failures
- Taking any damage at 0 HP: one failure (crit = two failures)

*Note: Under house rules, the DM rolls these in secret and narrates the result.*

---

## Short vs Long Rest (Gritty Realism — House Rule)

| Rest | Duration | Restores |
|------|----------|---------|
| Short | 8 hours | Hit Dice (spend them for HP), Channel Divinity |
| Long | 7 days | All HP, all spell slots, all abilities |

---

## Useful API Endpoints

- Spells: `https://api.open5e.com/v1/spells/?name=hunter's+mark`
- Monsters: `https://api.open5e.com/v1/monsters/?name=gnoll`
- Classes: `https://api.open5e.com/v1/classes/paladin/`
- Conditions: `https://api.open5e.com/v1/conditions/`
- All accessible via the `dnd-5e` MCP server tools

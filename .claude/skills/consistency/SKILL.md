---
name: consistency
description: Checks Shadow Of Korzen talents and rules against the project's wording and tag conventions. Use whenever adding or editing talents, classes, races or rules in data/ or docs/, before reporting the edit as done, and when the user asks for a consistency check.
---

# Consistency

Go through the entries line by line and check each one against every rule below. After an edit, check the entries you touched. When asked for a full check, check every talent in `data/classes/`, `data/races/` and `data/extra-talents.yaml`.

Skip unwritten entries (`text: ""`).

## Rules

1. **Action** – every talent has exactly one of these tags: `Standard Action`, `Move Action`, `Minor Action`, `No Action`, `Passive`.
2. **Damage type** – every attack is tagged `Physical`, `Mystical` or both. Physical exists in the physical realm (fire, blades), also when made by a spell. Mystical exists only in the realms of mind or magic (curses).
3. **Range** – every attack is tagged either `Melee` or `Ranged`, never both.
4. **Opening** – the text of every attack begins with how it is made:
   - weapon: `Make an attack with a melee weapon`, or a specific one: `Make an attack with your natural weapons`
   - spell: `Cast a spell`, or a specific one: `Cast Telekinesis`

An attack is a talent used against enemies to deal damage or put a negative effect on them.

## Fixing

- Fix tag spelling and opening wording yourself when the meaning is clear from the entry.
- Ask when the fix is a game decision: which action it costs, its damage type, its range, weapon or spell, or whether it is an attack at all.
- Never change what a talent does.
- Outside the entries you were asked to edit, report problems instead of fixing them.

Report one line per problem: `file – talent – rule – suggested fix`. If everything passes, say so in one line.

## Adding rules

When the user gives a new convention, add it to the numbered list above.

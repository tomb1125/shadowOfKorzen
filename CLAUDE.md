# Shadow Of Korzen — instructions for Claude

Website for an original tabletop RPG (in English): rulebook with tooltips + character builder. VitePress (Vue). This project is the master copy; the old Obsidian vault (`C:\Users\tomsz\Projects\shadow-of-korzen-legacy\Obsidian Vault\Legacy`) is an archive only.

- `npm run dev` – local site; `npm run build` – static site in `docs/.vitepress/dist`. Run the build after changes and fix any `[data]` / `[docs] Unresolved link` warnings and schema errors.
- `data/*.yaml` is the single source of truth for game entries (attributes, glossary, effects, actions, ingredients, races, classes, talents, mutations, armor…). Rule pages and the builder both render from it. Never copy entry text into markdown pages – use the components (`<Entries set="…"/>`, `<Races/>`, `<Classes path="basic"/>`, `<TalentIndex/>`).
- `lib/schema.ts` defines the data shapes (zod). Adding a field = update the schema first. `lib/rules.ts` holds formulas (XP, wounds…) shared by pages and builder. `lib/character.ts` is the save-file format – bump `CHARACTER_VERSION` on breaking changes.
- `docs/` holds prose pages. `[[Name]]`, `[[Name|label]]`, `[[kind:Name]]` make tooltip links to data entries (also inside YAML `text`); `[[/page#anchor|label]]` is a plain link. `draft: true` in frontmatter hides a page unless `DRAFTS=1`.
- Weapons are deliberately not migrated yet (see the legacy `Mechanics/Equipment.md`).
- Keep lore and mechanics consistent: grep `data/` and `docs/` before adding a new fact. Don't invent content the user hasn't written; leave `text: ""` for unwritten entries.
- After editing talents, classes, races or rules, run the `consistency` skill on the changed entries.

## Writing style – be brief
- State the rule in one or two plain sentences. At most one short example, inline ("A failed 97 costs 7").
- Lists are one line per item: `Name – short descriptor`.
- One `##` heading per topic. No sub-sections, bold labels, intros or flavour paragraphs (one short flavour line at most).
- Don't explain why a rule works, give strategy tips, GM advice, optional rules, design notes or math results unless asked.
- When in doubt, write less.

## Lore
Fantasy + 80s sci-fi: Guns, Steel, Glass, Magic, Lasers. Gothic cathedrals and brutalism, motorcycles and airships, glam metal and punk, toxic forests and crystal mountains, dieselpunk and cybernetics, machine gods and sun cults, feudal kingdoms and megacorporations, synthesizers, campy villains, spectacular duels.
New Gods (Fire/Guns, Steel/Swords, Glass, Syntax, Jackets) defeated the Old Gods; the world is a post-apocalyptic mess.

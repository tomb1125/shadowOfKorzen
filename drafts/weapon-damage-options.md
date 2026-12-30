# Weapon damage – options to compare

All options share this rule: after a hit, roll D12. On the weapon's **Max on** value or higher, deal **Max** damage, otherwise deal **Min** damage. Boons, Banes and Flux affect only the D100, never the D12.

"Avg" is the average damage of one hit. All numbers are first guesses.

## Comparison

| Option | What sets the value | Known before attacking | Extra to track | Main risk |
| --- | --- | --- | --- | --- |
| 1. Weapon value | The weapon | Both results and the odds | Nothing | Weapons differ only by numbers |
| 2. Armor value | The target's armor | Both results and the odds | Nothing, and the Armor Save roll goes away | Needs an armor number for every enemy |
| 3. Setup | Your actions this round | Exact damage, if set up | Whether the condition is met | Conditions must be hard enough to earn |
| 4. Open die | A die rolled in advance | Exact damage, always | One die per character | Turns take longer to plan |
| 5. Build-up | Your previous hits | Both results, and Max is guaranteed eventually | Current value per character | Most bookkeeping |

## 1. Weapon value

Each weapon has its own fixed value. *Sword 4/8, 7+: a D12 roll of 9 deals 8 damage, a roll of 3 deals 4.*

| Weapon | Min | Max | Max on | Avg |
| --- | --- | --- | --- | --- |
| Dagger | 4 | 6 | 7+ | 5 |
| Sword | 4 | 8 | 7+ | 6 |
| Axe | 3 | 12 | 9+ | 6 |
| Rapier | 2 | 8 | 5+ | 6 |
| Pistol | 3 | 7 | 7+ | 5 |
| Rifle (2-handed) | 3 | 11 | 7+ | 7 |
| Shotgun (2-handed) | 5 | 11 | 7+ | 8 |

## 2. Armor value

The value is 5 + the target's armor bonus, the same for every weapon. This replaces the Armor Save. *Against Armor +3 you deal Max on 8+.*

| Weapon | Min | Max | Avg, no armor (5+) | Avg, Armor +3 (8+) | Avg, Armor +5 (10+) |
| --- | --- | --- | --- | --- | --- |
| Dagger | 4 | 6 | 5.3 | 4.8 | 4.5 |
| Mace | 5 | 7 | 6.3 | 5.8 | 5.5 |
| Sword | 4 | 8 | 6.7 | 5.7 | 5.0 |
| Axe | 2 | 11 | 8.0 | 5.8 | 4.3 |
| Rapier | 3 | 9 | 7.0 | 5.5 | 4.5 |
| Pistol | 3 | 7 | 5.7 | 4.7 | 4.0 |
| Rifle (2-handed) | 4 | 10 | 8.0 | 6.5 | 5.5 |
| Shotgun (2-handed) | 3 | 14 | 10.3 | 7.6 | 5.8 |

High Max weapons are best against unarmored targets, high Min weapons against armored ones. The axe beats the mace at no armor and loses to it at Armor +5.

## 3. Setup

Each weapon has a condition. If you meet it, deal Max without rolling the D12. Otherwise Max on 9+.

| Weapon | Min | Max | Condition | Avg without it |
| --- | --- | --- | --- | --- |
| Dagger | 3 | 9 | Target is Exposed | 5 |
| Sword | 5 | 8 | You parried since your last turn | 6 |
| Axe | 3 | 9 | You moved towards the target this round | 5 |
| Rapier | 4 | 10 | No one else is adjacent to the target | 6 |
| Pistol | 3 | 7 | You dashed this turn | 4.3 |
| Rifle (2-handed) | 4 | 10 | You did not move this turn | 6 |
| Shotgun (2-handed) | 4 | 13 | Target is adjacent | 7 |

The axe and rifle conditions already give a Boon through Strike and Shoot, so they would be rewarded twice.

## 4. Open die

Roll your D12 at the start of combat and leave it on the table for everyone to see. Your next hit uses that number, then you roll a new one. Weapons use the table from option 1.

*Your die shows 6. The rapier (5+) would deal 8, the axe (9+) only 3, so you attack with the rapier and keep the axe for a better die.*

You cannot reroll the die without hitting, so a low number stays until you spend it.

## 5. Build-up

Every hit that deals Min lowers your value by the weapon's Step. Dealing Max, changing weapons or ending the encounter resets it.

*Axe 3/12, 10+, Step 3: after Min hits the value drops to 7+, then 4+, then 1+, so the fourth hit is always Max.*

| Weapon | Min | Max | Max on | Step | Min hits in a row, at most | Avg, long run |
| --- | --- | --- | --- | --- | --- | --- |
| Dagger | 4 | 6 | 7+ | 6 | 1 | 5.3 |
| Sword | 4 | 8 | 7+ | 3 | 2 | 6.5 |
| Axe | 3 | 12 | 10+ | 3 | 3 | 7.1 |
| Rapier | 3 | 8 | 7+ | 3 | 2 | 6.1 |
| Pistol | 3 | 7 | 7+ | 3 | 2 | 5.5 |
| Rifle (2-handed) | 3 | 12 | 10+ | 4 | 3 | 7.3 |
| Shotgun (2-handed) | 5 | 12 | 9+ | 4 | 2 | 8.7 |

## Randomness

Two results are not automatically less random than 2D10. What matters is the gap between Min and Max.

| Damage | Avg | Typical distance from avg (standard deviation) |
| --- | --- | --- |
| D6 | 3.5 | 1.7 |
| 2D10 | 11 | 4.1 |
| Sword 4/8, 7+ | 6 | 2.0 |
| Axe 3/12, 9+ | 6 | 4.2 |

At 7+, a gap of 4 is about as random as a D6, and a gap of 8 is about as random as 2D10.

## Damage scale

The numbers are set against the current Wound Check. Total damage taken in an encounter leads to:

| Damage | No wound | Light | Heavy | Critical |
| --- | --- | --- | --- | --- |
| 5 | 50% | 45% | 5% | 0% |
| 10 | 0% | 78% | 22% | 1% |
| 15 | 0% | 53% | 45% | 2% |
| 20 | 0% | 28% | 67% | 5% |
| 30 | 0% | 0% | 86% | 14% |

One sword hit is usually no wound or a light one, and three hits (about 18) are usually a heavy one.

## Open questions

- When does an enemy fall? The rules have no enemy health yet, and Min and Max should be set so that "two Max hits or three Min hits" means something.
- What does the Armor Save do? Options 1, 3, 4 and 5 keep it, which adds another roll after the hit.
- What does the enchantment "Critical Chance range increased by 10" become? It could lower the value by 1.

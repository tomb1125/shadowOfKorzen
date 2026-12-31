# Combat

Actions: Standard, Move, Minor.

## Start of Combat

When combat starts each player and enemy rolls D100 for initiative. We are moving from the first player to the last. When we reach last player we move again.

## Round Structure

In order of initiative, players and enemies take their turns.
Each turn a player gains a Standard Action, a Move Action and a Minor Action. [[Interrupts]] are not counted as they are not on the player turn.
Actions cannot be converted, eg. you cannot take two Minor Actions.

## Interrupts

Whenever a character performs an action that requires rolling D100, one another character may perform an interrupt. To do so they should choose an action that requires rolling D100. They roll D100 once and check it against both their own difficulty and the roll they are interrupting.

- If they beat both (equal or lower than their own difficulty and lower than the initial roll), interruption is successful. The action is performed before enemy action. It can affect enemy roll, your defenses or if it allows to move, they might dodge the attack all together. Specifically [[Banes]] may remove [[Boons]] or might need to be additionally rolled and may cause the initial action to miss.
- If they fail to beat either of them, interruption is failed and the action fails. Additionally, interrupting character gains only minor action on their next turn and cannot take any more interrupts until end of their next turn.

*Robot fires a laser straight into Darkblade, and the mechanical maniac rolls 65 which is a hit. Darkblade wants to use his ability "Dark Bolt" to inflict blindness as an interrupt. His difficulty is 45, so he has to roll 45 or lower and also lower than 65. He rolls 36 which beats both, so the interrupt is a success - as laser charges up, dark bolt glides into the robot and blindness is inflicted on him before firing the laser. Since blindness inflicts Banes Robot will now have to check if he would miss altogether. If Darkblade rolled 50, he would beat the Robot but not his own difficulty, so the whole interrupt would fail.*

*Robot now slams Darkblade with heavy fist and rolls 24. Darkblade tries to interrupt and move out of the way, but the chances are slim. He uses his 'Dash' that requires him to roll for [[Dexterity]] (60). Darkblade rolls 56, way higher than 24. The interrupt fails, so he does not move and the Slam connects. Additionally he suffers penalty for failed interruption - on his next turn he will have no actions and he cannot attempt new interruptions.*

We choose a character who can interrupt based on following factors:

1. Character that is target of an action can interrupt it.
2. If point 1. does not determine single character (multiple targets, or no targets), the closest character can interrupt.
3. If point 2. does not determine single character (closest are equally close), the one that will be first to move due to initiative order is first to move.

*Example 1: Darkblade is attacked by a goblin with a sword. As a single target of this action only he can interrupt.*

*Example 2: Darkblade and his trusted companion Zag-Zig are being targeted by an exploding arrow by a flaming skeleton. They are both targets, we choose person who is closer to the skeleton (Let's say Zag-Zig) and they can try to interrupt.*

*Example 3: Darkblade and his party are closely surrounding evil sorcerer who is buffing himself with corrupted power. Since there is no target of this power, and multiple characters are equally close, we check who is closest in initiative - only this person will be able to try to interrupt.*

## Shooting into Crowd

Whenever a character performs a melee or ranged attack against a character and multiple characters are adjacent and clumped into a group, they must choose two closest characters from this group to attack. This attack gains 1 [[Boon]] but eventually hits random target (odd roll - left one, even roll - right one from point of view of GM). If this attack rolls 6 on any Boon, the shooter can choose the target themselves.

## Standard Actions {#standard-actions}

<Entries set="actions" type="standard" />

## Move Actions {#move-actions}

<Entries set="actions" type="move" />

## Minor Actions {#minor-actions}

<Entries set="actions" type="minor" />

## Effects {#effects}

Duration of a negative effect depends on the size of the affected creature:

- Smaller than the source – until the end of the encounter.
- Equal to the source – one turn.
- Larger than the source – the effect cannot be placed.

Some effects are "long lasting" which means that their duration last one step longer, eg one turn on larger enemies than you. Long Lasting effects on minions are permament.

*Example: you cannot [[Stun|stun]] a dragon, but if you stun a goblin it will stay stunned until fight ends*

See [[/mechanics/effects|all effects]].

## Wounds and Damage

Whenever you are affected by something dangerous (usually enemy strike or falling from heights or burning) you take [[Damage]]. Damage in itself are bruises, cuts, concussions but nothing “solid yet”. [[Wounds]] are permanent lasting damage and we have three types: light, heavy, critical. Only when the danger passes you are able to assess yourself and see the real damage (or sometimes realise that you’re a goner). When the encounter ends (combat or a longer piece of exploration or action) you perform a [[Wound Check]]:

1. Roll D10, if you roll higher than your damage you take no damage.
2. Otherwise add D20 to the result, if you roll higher than your damage you take a [[Light Wound]].
3. Otherwise add D100 to the result, if you roll higher than your damage you take a [[Heavy Wound]].
4. If the combined results are still lower than your damage you take [[Critical Wound]].
5. Regardless of results, clear all damage.

*Example: you took 12 damage and after encounter you are making Wound Check. You roll D10 (this is just formality since there is no way to pass it with just D10) - and roll an 8. Since 8 is lower than 12, you have to continue rolling till you pass the threshold. Then you continue rolling and add D20, with a result of 9. Since 8+9=17 is higher than 12 we stop here and you take only a light wound.*

- Compacting wounds – small wounds are compacted into bigger wounds. When you gain a third light wound, clear all three and gain a heavy wound instead. When you would gain a third heavy wound, clear all three and gain a critical wound instead.
- Cruel Wounds – some wounds may carry additional conditions. Heavy Wound into leg can slow you until it is healed. When compacting such wounds all rules of compacted wounds are carried to the more serious wound.
- Wound Limits – when you take a third Critical wound, you are unconscious or dead depending on what happened.
- Deadly enemies – some dangerous enemies have abilities to directly deal wounds to you. As a general rule - if something is smaller than a regular human it can at most deal light wounds. Elite human sized enemies can deal heavy wounds directly. If something is bigger than you - you can expect critical wounds to be dealt directly.


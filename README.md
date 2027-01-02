# Battle Blitz

Open battle-blitz.html for a standalone copy, or run `python3 -m http.server 8010 --bind 127.0.0.1` in this directory and visit http://localhost:8010/. The local server is accessible on the host computer. The standalone HTML includes the font, styles, artwork, and game logic.

A How to Play card opens the first time the game is played (howto.js). The ? beside the hint opens it again on the ready and pause screens.

Tap Attack to begin. The knight starts with 100 HP and the ogre with 500 HP. The game pauses when the window loses focus. Tap a control to resume, or after a fight to return to the ready screen.

- **Attack (J)** swings the sword. Chain three strikes for 10, 10 and 20 damage.
- **Stamina** pays for everything: 5 for a swing (nothing for a charged one), 10 for a jump and 10 for a blocked hit. It comes back at 10 every 1.5 seconds. A perfect parry gives 10 back, and so does breaking one of the mage's crystals. Without enough of it nothing happens and NO STAMINA pops up. Answering the hermit's bell is free.
- **Block (K)** guards for 340 ms on a tap or continuously while held until stamina runs out. Only a fresh press can parry. A regular block spends one stamina tick (10 of 50 points). Successful blocks briefly shake the arena unless reduced motion is enabled. A block in the last 140 ms before impact restores one tick and banks one sword charge, up to three. Each successful hit uses one charge for 10 extra damage. Three charged strikes deal 20, 20 and 30 damage. Blocking requires at least 10 stamina and has a 180 ms cooldown. Pressing again within 300 ms of a block that met nothing still blocks but cannot parry. One point recovers every 0.3 seconds.
- **Jump (Space)** clears a red slam. Land before jumping again.

Win and the letters of YOU WIN land on a short fanfare while the knight walks off to the next boss. Tap to make him sprint there. Lose and YOU DIED fades in over a slow lament. Beating the last boss adds a note that more are on the way. Both screens and their tunes are in endings.js. With reduced motion the text fades in and the knight stays put.

Every boss shows its wounds in stages, a quarter of its health apart. The ogre loses armour, the assassin's cloak tears and the duelist's suit breaks up. The mage's skull cracks and his robe goes to ribbons, more cracks open in the golem and his fists chip, each wolf keeps its own cuts, the djinn's horns snap and holes stay open in his cloud, and stone spreads over the Gorgon while her gold cracks. See wear.js for the last five.

## Weapons

Choose one before a fight, by button or with 1, 2 and 3. They live in `weapons.js`.

- **Sword:** three cuts (10, 10, 20). A perfect parry puts 10 more on the next one and makes it free.
- **Greatsword:** hold Attack to charge, let go to swing. The tiers deal 14, 30, 52 and 80, and take 0, 0.4, 0.85 and 1.3 seconds to reach. The last two are shut until a perfect parry opens them, one each, and both shut again after they are used. Raising the shield loses the charge, unless the block turns out to be a perfect parry, and so does being hit. Jumping keeps it. Letting go of Attack right after a parry drops the shield and swings at once. A swing costs 10 stamina, or nothing at the last two tiers. His shield is a tower shield. Tiers 3 and 4 go through anything that would be GUARDED. It breaks two of the mage's crystals at once, or three at a high tier.
- **Epee:** five thrusts (11 each, then 24) and a small round buckler. The parry window is 0.09 seconds rather than 0.14. Each perfect parry in a row adds 1 to every thrust, up to 8, until he is hit or blocks without parrying. A staggered boss stays down 0.8 seconds longer, and cutting it costs no stamina and uses up no parry.

## Level 1 · Ogre Brute

The ogre throws a left jab, a right jab 0.6 seconds later, then a one-handed overhead smash after another second. The jabs deal 10 damage each and the overhead smash deals 20 and can be blocked or parried. Hold through the combo or time separate parries. Jump the red slam to avoid 20 damage.

The ogre raises both fists to guard between openings. Each sequence has a 50% chance of a punch combo or a slam until two of the same type occur in a row. The next sequence then switches types. A slam sequence is always one slam. Jump it to avoid 20 damage. Watch for the lowered guard. You can hit him from the first punch windup, between the punches, and for 0.65 seconds after the combo. A perfect parry charges the sword, so a cut between punches can deal 10 extra. After the slam you have 0.95 seconds. Perfectly parry all three punches to stun the ogre for 1.30 seconds instead of 0.65. The next attack shifts back by 0.65 seconds. The sword must connect during the opening. A guarded swing preserves the parry bonus.

Beaten, he drops to his knees and falls flat on his face.

At 250 HP the ogre turns red. Its attacks and punch recovery run 25% faster. You can hit the ogre from the slam windup through the impact. Vulnerability continues for 0.95 seconds after it, even during enrage. The glowing outline still signals a slam.

## Level 2 · Elven Assassin

Clear Level 1 and tap a control to continue with full health and stamina. To start here directly, visit http://localhost:8010/?level=2 or append `?level=2` to the offline file URL. Defeat retries the current level.

The assassin has 350 HP. She opens with dagger cuts or a knife volley and uses each of her three attacks once before reshuffling.

- A blue-white flash signals three dagger cuts spaced 270 ms apart. Each deals 10 damage.
- Jump when she dashes behind you and glows red. The backstab bypasses blocks and deals 40 damage. She returns to her starting side before the opening.
- She hovers and throws knives for 10 damage each. Each volley uses a different rhythm from the previous one. She throws five knives initially, six at 66% HP or below, and seven at 33% HP or below.

Perfectly parry all three cuts or every knife in a volley to stun her and extend the opening by 0.65 seconds. The sword stores up to three charges.

Edit index.html, game.js, light.js, art.js, assassin.js, mage.js, golem.js, duelist.js, wolves.js, djinn.js, gorgon.js, hermit.js, knight.js, wear.js and endings.js for development. light.js holds the shared lighting, shadows, ledge and canvas scaling. Run `python3 standalone.py` to update the offline copy. Jersey 10 is distributed under the bundled license.

## Level 3 · Skeletal Mage

Beat the Elven Assassin or open http://localhost:8010/?level=3. The mage has 400 HP. He hovers out of reach until all five crystals are broken, then falls. He can be hit from the moment he starts to fall, until he is back in the air, about 1.7 seconds in all. Break a crystal with a slash in mid-air or a perfect parry in mid-air. The book keeps casting while he swings, so a wave and a strike together must be jumped and then blocked in mid-air. The hit that takes him to half health enrages him at once, and the next rotation overlaps more attacks. The spellbook shows a rune for each spell in flight. Enraged, he pulls out a second book: the first shows the first spell of the chain and the second shows the second. One jump clears Bone Spikes and the wave behind them. A red outline means jump and a glint means block. The outline for a later spell waits until a pending scythe has landed.

- Bone Spikes erupt under the knight for 20 damage.
- Necrotic Wave sends two or three waves for 10 damage each.
- Scythe Strike is a physical blow for 20 damage. Block as the blade glints, on the ground or in the air. It ignores height, so jumping alone does not avoid it.
- Grave Collapse lasts 0.32 seconds and deals 30 damage once. Jump about 0.2 seconds before it erupts.

Jump on red and slash while airborne. Each aerial hit or perfect mid-air parry breaks one purple crystal. Progress carries across spell rotations. After the fifth crystal every spell on its way goes out, he drops within 0.44 seconds and stays down for 1.5, long enough for one full combo. All five crystals return when he rises.

## Level 4 · Stone Golem

Beat the Skeletal Mage or open http://localhost:8010/?level=4. The golem sleeps as a rock pile until the fight starts. He has 600 HP and a thin crack down his body. He never guards, so any swing can land, even while he is attacking. An uncharged hit only chips him for 1 damage, or 2 on the third strike. Parry to charge the sword. Each charged hit deals full damage and breaks the crack wider. The third splits him open, interrupts whatever he was doing and stuns him for 2.3 seconds, when every hit deals full damage. He then grinds shut and the crack starts again as a hairline. While the crack is closed, an opening ends early once the sword has no charge left to spend.

- Stone fists: a punch for 10 damage, then a two-handed hammer for 20. Block or parry on the glint.
- Boulder: torn from the courtyard and thrown for 20 damage, followed by a punch. Block or parry on the glint, or jump it.
- Stomp: jump the red outline to avoid 20 damage, then block a punch on landing.

At 300 HP he splits for good, catches fire and comes up roaring, 25% faster. He cannot be hurt for the 1.4 seconds this takes. He adds a second punch, throws two boulders, and follows the stomp with a hammer and a punch.

## Level 5 · Storm Djinn

Beat the Stone Golem or open http://localhost:8010/?level=5. He has 650 HP and hovers out of reach. While he is up in the air, parry. When he comes down, jump.

- Rally: he throws a ball of lightning. A perfect parry sends it back and he returns it. His throws always go medium, fast, slower, and then the last one floats back slowly. Return that and he is beaten: the ball hits him for 10 damage plus 10 for each perfect parry, and he falls within reach for about a second, long enough for one full combo. A plain block pops the ball back but does not count toward the rally.
- High rally: every second rally has high balls in it, always the second and the last. While the ball before it is still on its way back, a red spark gathers under him and his outline turns red. It strikes down, runs along the ground and arrives together with the high ball, so jump the spark and parry the ball in mid-air. Stay down and the spark deals 20 damage while the ball sails overhead and ends the rally.
- Slam: jump the red outline to avoid 20 damage. His fist then sticks in the stones for about a second and can be cut. Enraged he slams twice, 1.3 seconds apart, and the first fist can be cut too, for two thirds of a second.
- Sparks: jump the red sparks that skim along the ground for 20 damage each. There are two the first time, then three, and so on in turn.

He always repeats rally, slam, high rally, sparks. Lightning jumps between his horns before every throw, and the ball flashes just before it arrives. At half health the storm strikes him, ENRAGED flashes up and he turns storm-dark with electric blue light. Lightning then splits the sky every second or two. With reduced motion the flashes are off. From then on he always throws two balls at once, on a galloping beat of six parries: one-two, one-two, one-two. He repeats two balls, two slams, two balls, sparks. The second time, the middle pair comes in high, and one jump covers both.

## Level 6 · Twin Wolves

Beat the Storm Djinn or open http://localhost:8010/?level=6. A pale wolf and a dark wolf hold either side of the knight, who always faces right. Each has 300 HP and its own half of the health bar. The bar dims for whichever is behind him.

- The wolf in front bites. Its eye flashes 0.2 seconds before the blow. The pale wolf always snaps twice in an even rhythm for 10 damage a time, and the dark one makes a single great leap for 20.
- The wolf behind goes for his heels, outlined in red. Jump to avoid 20 damage. It cannot be blocked or cut.
- Each wolf bites, then the one behind goes for his heels before it bites again. Then they charge past each other and trade places. One jump clears both.

The sword only reaches a wolf that has come in to bite. Parry every bite in a phrase to stagger the wolf in front for 1.25 to 1.85 seconds. At 300 HP between them each phrase gains one more bite. When one falls the other howls and is enraged. It charges past once and snaps twice, then repeats four phrases in order: a great leap, two charges and a leap, two snaps, two charges and two snaps.

## Level 7 · Gorgon Seer

Beat the Twin Wolves or open http://localhost:8010/?level=7. She has 700 HP and stays out of reach until she leaves something lying in front of the knight.

- Bites: the four snakes of her hair strike in turn on an even beat for 10 damage each. Each rears back to the same place and flashes 0.3 seconds before it bites. The last one lies on the flags for 0.85 seconds and can be cut. Parry every bite in the set and she is staggered for about a second and a half instead. Each snake turned to stone makes the set shorter.
- Gaze: she wears a blind mask, and the one eye on its brow opens and lights up, a thin line finds the knight and the hall darkens. The eye flashes 0.3 seconds before it lands. A perfect parry throws it straight back for 30 damage: she is staggered for about two seconds, and one snake turns to stone and stops biting. The last snake is never petrified. Without a parry, keep the shield up until it ends. Holding it off drains stamina the whole time, 20 for a full look, and the shield drops when less than 10 is left. Any time spent in the open costs 5 damage about six times a second.
- Tail: jump the red outline to avoid 20 damage, then cut the tail while it lies there.

She always repeats bites, gaze, bites, tail. At half health she screams, ENRAGED flashes up and she turns a fierce, bright green. Whatever is stone stays stone, but new snakes sprout until five are alive. She then repeats bites, two tail sweeps, gaze. The bites come faster and she looks twice, a short glance and then the full stare. Parry the second to stagger her. Beaten, she turns to stone and crumbles. If the knight falls, whatever the cause, her look turns him to stone from the feet up and he is left standing as a statue.

## Level 8 · Spectral Duelist

Beat the Gorgon or open http://localhost:8010/?level=8. He has 550 HP and fights with two swords in set rhythms. Every swing lands on him, so parry a beat, slash, and parry the next. The flash comes 0.21 seconds before each blow, and its note climbs through the rhythm.

- At full health he uses even beats, pairs, and a low sweep outlined in red with one more blow 0.8 seconds after it.
- At half health he is enraged and calls up two spectral blades. They strike the light beats of a waltz, echo his pairs, and fill in a cascade that speeds up before a held finish.

Each blow deals 10 damage, or 20 for the sweep and the two-sword finish. He cannot be hurt for the 1.1 seconds he spends summoning. Every rhythm ends on a blow to parry, even the ones with a sweep. Parry every blow, and jump the sweep if there is one, to stagger him: he drops to one knee for 1.7 to 2.5 seconds, longer for longer rhythms.

His armour cracks and then breaks off as he weakens: the far pauldron at 75%, the breastplate at half health, and the near pauldron at 25%. This is only for show and does not change the damage he takes. On death his helm splits in two and the rest of him burns away.

## Level 9 · Bell Hermit

Beat the Spectral Duelist or open http://localhost:8010/?level=9. He has 600 HP and hides under a bronze bell for the first half of the fight.

- Rhythm: he tolls the bell from inside, then tips the rim up and peeks out to listen. Strike the bell in the same rhythm. Nothing on screen explains this. A strike only rings while he is listening, and each one in time makes the bell glow brighter. The first strike can come any time within 3.2 seconds, and the whole phrase may run up to about a quarter fast or 40% slow, as long as its shape is right. Get it right and the bell cracks for 100 damage.
- Get it wrong, or wait too long, and it thuds and he chuckles. Then he heaves the bell up and drops it: jump the red outline to avoid 20 damage. He tolls the same rhythm again straight after.
- The three rhythms are three even tolls, long-short-short, and short-short-long-short.
- Swipes: each of the first two cracks makes him lift the bell and sweep his arm along the ground, fast. They can only be jumped, for 10 damage each, and turn red 0.65 seconds ahead. After the first crack there are two, about a second apart. After the second there are three: two 0.22 seconds apart that go under one jump, then a last one.

Nothing but the rhythms can hurt him while he has the bell. The gold half of his health bar is what is left of it, in three pieces, one for each rhythm.

The third rhythm shatters the bell for another 100 damage. He grabs a shard for a sword and the crown for a shield, ENRAGED flashes up, and he attacks in the same three rhythms, in order, with a low red cut to jump after each. He settles behind his shield first every time. One knock on it means a rhythm is coming, and its first blow lands 1.5 seconds after the knock. The low cut has no knock, but he glows red for a full second before it lands. Blows do 10 damage and the last of each rhythm 20. Parry a whole rhythm to stagger him for over two seconds. Otherwise the blade sticks for 0.8 seconds. Any other time the shield turns every hit. Below a quarter of his health the shield breaks up. Beaten, he sits down hard, looks up, and the crown of the bell drops over his head.

## Level 10 · Red Wyvern

Beat the Bell Hermit or open http://localhost:8010/?level=10. He has 650 HP and can only be reached when his head is on the ground.

- Bites: three in a row for 10 damage each, in one of two rhythms. His muzzle flashes 0.3 seconds before each. Afterwards he is winded for about a second. Parry every bite in the set and he is staggered for longer.
- Volley: he takes off and rains down stones and fireballs. A perfect parry knocks a stone back at him for 10 damage, and five in one volley (of seven) bring him down for 2.5 seconds. Anything already in the air when he falls still lands, so deal with it first. Fireballs run on along the ground, so jump them. His outline turns red before he spits one.
- Fire breath: he breathes in, then breathes fire for just over a second. Hold the shield up the whole time. It drains about 20 stamina, and every moment unguarded burns. He is out of breath afterwards.
- Tail: jump the red outline to avoid 20 damage. He is straight back on his feet afterwards, so there is no opening.
- Talons: he flies off, then swoops back across the screen for 20 damage. His talons flash 0.3 seconds before. A perfect parry knocks him out of the air for 1.5 seconds.

He always repeats bites, volley, breath, tail, talons. Below half health he roars once he is back on his feet, and ENRAGED flashes up. He then repeats volley, bites, tail, breath, talons, with four bites, a longer volley of nine stones and three fireballs that takes seven parries to end, two tail sweeps and two passes with his talons.

His wings tear, a horn snaps and the blade of his tail breaks as he weakens. His frames are one indexed picture in `wyvern.js`, with only the changes stored for each stage of damage.

## Level 11 · Hungry Mimic

Beat the Red Wyvern or open http://localhost:8010/?level=11. It has 600 HP. The health bar calls it Treasure Chest until it wakes. It is a chest in a pirate's vault, under his flag, that does nothing until it is hit, or until seven seconds have gone by. Shut, it cannot be hurt. Every opening starts with a rattle and a crack of the lid, and the crack says what is coming:

- **Gold:** warm light and the chink of coins. A real opening.
- **Teeth:** a creak and a pair of eyes. Bites to parry; parry them all perfectly and the lid jams open.
- **Tongue:** red outline, then a whip along the floor. Jump it, then cut the tongue while it lies there.

At half health it swallows the hoard behind it and comes back enraged, crusted in the gold, with two more: a **trick**, where the gold light goes out and the teeth come out, and **coins**: it rocks back on its heel with its mouth heaped with gold and a coin in its teeth, then spits four, which can be parried straight back. Return them all and it chokes.

When it dies, one teal coin rolls out of the gold and the knight picks it up on his way out. Levels 11 to 15 follow from that: the coin is a pirate captain's, and the sea wants it back.

## Level 12 · Reef Crab

Beat the Hungry Mimic or open http://localhost:8010/?level=12. It has 620 HP and two claws to fight with, a big orange one held high and a small pink one held low. The third, on its far side, is for show. It opens up for about a second after each attack. A closed claw is a blow, and an open one is after something.

- **Snips:** the small pink claw is quick (10 damage), the big orange one slow (15). Parry a whole set perfectly to stagger it.
- **Snatch:** the small claw, open, wants the sword. Block or parry it. If it gets the sword, parry its swings to win it back.
- **Grab:** the big claw, open, with a red outline, wants the shield. Jump it. Blocking loses the shield, and hitting the crab wins it back.
- **Sweep:** red outline, 20 damage. Jump it.

At half health it sheds its reef, speeds up, sweeps twice, and adds a **rush** with both claws (20).

## Level 13 · Drowned Bosun

Beat the Reef Crab or open http://localhost:8010/?level=13. The captain's right-hand man has 640 HP and fights with the anchor of the captain's boat, still chained to it. He can be hit for about a second after each attack.

- **Throw and drag:** parry the anchor on its way out (15 damage). It lands behind the knight. When the chain goes tight, with a red outline, jump: it is dragged back along the sand for 20. A longer throw takes longer to come back.
- **Swing:** he whirls the anchor for three hits (10 each), and the last can come late.
- **Slam:** red outline, 20 damage. Jump it.

Parry every hit of a swing to stagger him. At half health he tears the chain out of the boat. Parried throws are now yanked straight back for one or two more hits, slams come in pairs, and he can **bite** while the anchor is still out.

## Level 14 · Drowned Kraken

Beat the Drowned Bosun or open http://localhost:8010/?level=14. It has 660 HP. The fight is on the deck of the captured boat. At first there are only two great tentacles and a light under the water. One that has struck lies on the boards for about a second, where it can be cut.

- **Lash:** two or three blows from alternating arms (10 each). Parry them all to stagger it.
- **Slam:** red outline, 20 damage. Jump it.
- **Barrel:** 15 damage. It is in the air for 0.6 seconds. A perfect parry knocks it back into the arm that threw it, or into its eye, and staggers it.

At 60% health the tentacles break the boat up, from the stern to the middle and from the middle to the bow. Each time one rears up in a red outline (20 damage): jump, and the knight is thrown back to the next part, or hit and thrown there if he does not. Then the sea goes quiet, and the rest of it comes up in the gap: a deep-sea squid with one lamp of an eye. From then on it lashes faster, always slams twice, follows lashes with a slam, and **spears** him with the near tentacle (15).

He also has a **stare**, and it is the first thing he does when he comes up. Everything goes dark except what is looking at the knight. Three eyes open in the dark one after another (four below 30% health), then each looks at him in the order and rhythm they opened in. Pale ones are parried (10) and the look goes back and shuts them; a red one rakes the deck and has to be jumped (20). The great eye is always last (15). Turned back with a perfect parry, it blinds and staggers him.

## Level 15 · Dread Captain

Beat the Drowned Kraken or open http://localhost:8010/?level=15. He has 1100 HP and fights the way the Spectral Duelist does: in set rhythms, and every swing lands on him, so parry a beat, slash, and parry the next. The flash comes 0.25 seconds before each blow and its note climbs through the rhythm.

Cuts and pairs of cuts deal 10 damage, thrusts and pistol shots 15. A low **sweep** and a **wave** are outlined in red, deal 20 and have to be jumped. Parry every blow of a rhythm, and jump what is red, to stagger him for 1.8 to 2.5 seconds, longer for longer rhythms. Every rhythm ends on a blow to parry.

- **Low water:** a march, a reel in pairs, one with a shot in the middle and one with a sweep.
- **The tide, from two thirds health:** a waltz, a broadside of shots and pairs, and waves that roll in when he drives his sword into the sand.
- **Sunrise, from one third:** rhythms of up to seven beats, two waves in a row, and a cascade that speeds up before a held finish.

He cannot be hurt while he calls the tide or the sun. Beaten, he gets his coin back.

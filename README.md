# Battle Blitz · Level 1 · Ogre Brute

Open battle-blitz.html for a standalone copy, or run `python3 -m http.server 8010 --bind 127.0.0.1` in this directory and visit http://localhost:8010/. The local server is accessible on the host computer. The standalone HTML includes the font, styles, artwork, and game logic.

Tap Attack to begin. The knight starts with 100 HP and the ogre with 500 HP. The game pauses when the window loses focus. Tap a control to resume, or after a fight to return to the ready screen.

- **Attack (J)** swings the sword. Chain three strikes for 10, 10 and 20 damage.
- **Block (K)** guards for 340 ms on a tap or continuously while held until stamina runs out. Only a fresh press can parry. A regular block spends one stamina tick (10 of 30 points). Successful blocks briefly shake the arena unless reduced motion is enabled. A block in the last 140 ms before impact restores one tick and banks one sword charge, up to three. Each successful hit uses one charge for 10 extra damage. Three charged strikes deal 20, 20 and 30 damage. Blocking requires at least 10 stamina. One point recovers every 0.3 seconds.
- **Jump (Space)** clears a red slam. Land before jumping again.

The ogre throws a left jab, a right jab 0.6 seconds later, then a one-handed overhead smash after another second. The jabs deal 10 damage each and the overhead smash deals 20 and can be blocked or parried. Hold through the combo or time separate parries. Jump the red slam to avoid 10 damage.

The ogre raises both fists to guard between openings. Each sequence has a 50% chance of a punch combo or a slam until three of the same type occur in a row. The next sequence then switches types. A double slam counts as one sequence. Slam sequences alternate between single and double, starting with a single. The second slam comes 1.1 seconds after the first at normal speed. Jump each hit to avoid 10 damage. Watch for the lowered guard. You have 0.65 seconds after the punch combo and 0.95 seconds after the final slam. Perfectly parry all three punches to stun the ogre for 1.30 seconds instead of 0.65. The next attack shifts back by 0.65 seconds. The sword must connect during the opening. A guarded swing preserves the parry bonus.

Edit index.html, game.js and art.js for development. Run `python3 standalone.py` to update the offline copy. Jersey 10 is distributed under the bundled license.

At 250 HP the ogre turns red. Its attacks and punch recovery run 25% faster. The final slam opens a fixed 0.95-second window at impact, even if enrage starts during recovery. The glowing outline still signals a slam.

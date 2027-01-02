# Adding motions and creatures

## Add a motion

1. Copy the closest motion to `src/creatures/<id>/motions/<name>.ts` and change it. The file name is the motion's id.

   ```ts
   import { defineMotion } from "../../../lib/motion.ts";
   import { Pose, wave } from "../../../lib/pose.ts";

   export default defineMotion({
     name: { ja: "うなずく", en: "Nod" },
     seconds: 2,
     loop: true,
     travel: 0, // metres moved forward in one cycle
     pose(t) {
       const p = new Pose();
       p.add("Head", 0.2 * wave(t));
       return p;
     },
   });
   ```

2. `pnpm dev`. The motion appears in the list and on the creature's page without registering it anywhere.
3. `pnpm check`. Every creature and motion is checked.
4. `pnpm strip <id> <name>` and look at the picture.
5. Remove it from [roadmap.md](roadmap.md) if it was listed there.

### Writing the pose

- `t` runs from 0 to 1. A looping motion must give the same pose and speed at both ends, so use `wave(t, late, times)` with a whole number of `times`.
- For motions with fixed timing (a lunge, a fall) use `track(t, [[time, value], ...])`.
- Feet go in `p.feet["ThighL"]` (the first bone of the limb). `stride()` gives a walking foot; set `travel` to `strideLength(reach, planted)` so the feet do not slide.
- Write lengths as ratios of `rig.leg`, so the motion still works for another size.
- A limb that does not step (an arm) is turned with `p.add("ArmL", pitch, yaw, roll)`.
- To say where each bone of a chain should point instead of how far it turns (a tentacle, a leg in the air), use `aimChain(p, rig, names, aims)` from `lib/aim.ts`. Turn the bones above the chain first.
- A thing the motion works on (a box, a ball) is added with `prop()` from `lib/prop.ts` and placed by the motion; see `motions/push.ts` of the triceratops. The view is fitted to all of its meshes, hidden ones too, so keep those near the creature.

## Add a creature

1. Write `src/creatures/<id>/creature.ts` with `defineCreature`: the name, the skeleton (`spine`, `tail`, `limbs`, `extra`) and the body thickness (`skin`). Start from the closest existing creature.
2. Add at least one motion in `src/creatures/<id>/motions/`.
3. Follow steps 2 to 5 above.

Bone names follow their role: `Hips`, `Spine1`, `Chest`, `Neck1`, `Head`, `Tail1` ..., `Thigh`/`Shin`/`Foot`/`Toes` and `Arm`/`Fore`/`Hand` with `L` or `R`. In the rest pose no bone is rotated, and knees and elbows should be slightly bent.

## When a check fails

The test name is `<creature>/<motion> > passes the <check> check`, and the message has the value and its limit.

| Check | Fails when | Look at |
| --- | --- | --- |
| `finite` | A number is `NaN` or infinite. | Divisions by zero in the motion. |
| `reach` | A leg cannot reach its foot. | `ahead` or `high` of the foot, or the root moving too far up (`p.move`). |
| `seam` | The pose at 0 and 1 differs (looping motions). | `times` in `wave` that is not a whole number, `track` keys with different ends. |
| `seamSpeed` | A bone's angular velocity jumps at the loop point by more than 20% of the fastest one. | A kink at `t = 0`, such as a foot landing exactly there. |
| `slip` | A planted foot moves over the ground. | `travel` against the foot's speed while `high` is 0. |
| `ground` | A joint or a tip is below the ground by more than 2% of the leg. | `high`, `p.move`, pitch of the neck and tail. |
| `bend` | A knee or elbow folds backwards, or bends outside 5 to 175 degrees. | The sign of the pitch of `Fore`; for legs, the rest joints of the creature. |
| `sway` | Without limbs: the head tip sways more than a third as far as the tail tip (seen from the root bone). | Make the wave grow towards the tail. |
| `weight` | More than 3,000 triangles or 64 bones. | The creature's tables. |

`creature/motion` pairs that do not pass yet are listed in [`tests/known.ts`](../tests/known.ts) and only those checks are skipped. When the test prints that one passes now, remove it from the list. Do not add a new motion to the list to get around a failure.

### Changes between motions

[`tests/changes.ts`](../tests/changes.ts) plays every motion of a creature with feet, changes to every other one at every 0.05 seconds of it, and measures the feet for up to 1.5 seconds, until the next motion plays alone. The work is shared by the files `tests/changes.1.test.ts` to `changes.6.test.ts`, which run side by side; a new motion needs no change there. The test name is `changing the motion of the <creature> > keeps the feet where they stand when <motion> is left`, and each line of the message names the motion changed to, what went over, and by how much at which moments: `to sit: sink, of the leg: 3.7% at 0.80 s, 7.8% at 0.85 s`.

| Measure | Fails when a change adds more than | Look at |
| --- | --- | --- |
| `slip` | 3% of the leg in one frame, for a foot on the ground. | A foot that the motion holds lower than 1% of the leg while it moves: lift it higher. |
| `slide` | 5% of the leg in one stay on the ground. | The same, and `travel` of the motion. |
| `sink` | 3% of the leg below the ground. | Heel and toe angles of a foot in the air, `p.move` at the start of the motion. Any other part, such as a wing tip, that is about half a turn away from where the next motion has it: it may take the way through the ground. |

Each is compared with what the two motions do when they play alone, so a motion that scrapes the ground on purpose does not fail. A motion that ends lying with its feet let go of (`p.loose`) is not left. A foot that is let go of is not measured.

A change to the shared `src/lib/` goes in its own commit, with all checks passing.

## Reading a strip

`pnpm strip <id> <name>` writes `.artifacts/strips/<id>-<name>.png`: eight moments of the motion seen from the left side (the creature faces left), bones on the top row and body on the bottom row. A looping motion is cut into eighths; the others are shown from the first pose to the last. Without arguments every motion is drawn. `--view top` (or `front`, `quarter`, several joined by commas) draws other sides, for example `pnpm strip fish swim --view side,top`; swimmers that bend sideways are best seen from the top. A creature that does not go where it looks, such as a crab, says so with `front` in its `creature.ts`, so that `side` and `front` still show its side and its face. `--from 0.3 --to 0.6` draws eight moments of that part only, into `<id>-<name>-0.3-0.6.png`, to look closely at a quick move such as a jump.

Look for:

- Feet: they should land, stay while moving back evenly, lift and swing forward. Left and right half a cycle apart for a walk.
- Weight: the body should drop and rise with the steps, not float.
- Joints: no sudden flips between neighbouring frames, nothing through the ground.
- Follow-through: neck and tail should lag behind the body.

The tool needs the Chromium that matches `playwright-core` and draws with the GPU. A single frame can be opened in `pnpm dev` with `?t=0.25&view=side&show=bones&ui=0#/rex/walk`.

# Using a creature in a game

There are two ways. Both need only `three`.

## Copy the code

Copy `src/lib/` and the folder `src/creatures/<id>/`. Motions are evaluated every frame, so lengths, speed and timing can be changed in the game.

```ts
import { Group } from "three";
import { createRig } from "./lib/rig.ts";
import { createSkin } from "./lib/skin.ts";
import { apply } from "./lib/gait.ts";
import creature from "./creatures/rex/creature.ts";
import walk from "./creatures/rex/motions/walk.ts";

const rig = createRig(creature.rig);
const model = new Group();
model.add(rig.root, createSkin(rig, creature.skin));
scene.add(model);

let time = 0;
function update(delta: number) {
  time += delta;
  // For a motion that does not loop: Math.min(1, time / walk.seconds)
  const t = (time / walk.seconds) % 1;
  apply(rig, walk.pose(t, rig));
  // The motion stays on the spot; move the model to make it travel.
  model.position.z += (walk.travel / walk.seconds) * delta;
}
```

The swim of the dog also lays a sheet of water (`water.ts`) next to the bones. Take the call out of `motions/swim.ts` if the game has water of its own. The GLB file does not contain it.

A few motions work on a thing of their own: the wall of the lizard's climb, the crate of the triceratops's push, the cat's fish, the ball of the throw, the sand under the turtle's crawl and the pool the gull drinks from. It is built in the motion file and added by `prop()` from `lib/prop.ts` next to the bones, so it shows as soon as the bones are part of a model, and only while they hold the pose of that motion (during a change it fades out). Take the `prop()` call out of the motion file if the game has things of its own. The GLB file does not contain them.

To change from one motion to another, let a `Mixer` play them. It replaces `apply` and the clock above:

```ts
import { Mixer } from "./lib/blend.ts";
import idle from "./creatures/rex/motions/idle.ts";

const mixer = new Mixer(rig);
mixer.play(idle);

function update(delta: number) {
  // Writes the pose into the bones and returns how far the creature moved (m).
  model.position.z += mixer.update(delta);
}

// Any time, also in the middle of a change:
mixer.play(walk);
```

| | |
| --- | --- |
| `mixer.play(motion)` | Changes to the motion over `mixer.seconds` (0.3 by default). |
| `mixer.cut(motion, t)` | Shows the motion at `t` (0 to 1) at once. |
| `mixer.update(delta)` | Moves on, writes the bones, returns the distance moved. |
| `mixer.motion`, `mixer.time` | What plays, and how many seconds into it. A motion that does not loop stops at its end. |
| `mixer.speed` | Metres per second at this moment. |

During a change the feet are not mixed like the rest of the body. A foot on the ground stays on its spot of the ground until the next motion lifts it; if that motion keeps it down, or the leg cannot reach the spot any more, the foot takes a short step. A foot in the air comes down once the leg reaches the place to land on, and goes along with the body until then. A cycle is entered at the moment where its feet are nearest to where they are, and two cycles (walk and run) stay in step while they mix. Creatures without feet are mixed bone by bone.

Move the model by exactly what `update` returns. A foot on the ground is held against that distance, so any other speed makes it slide.

For one mixed pose without a mixer, `blend(rig, solve(rig, a), solve(rig, b), w)` mixes two solved poses and `write(rig, solved)` puts the result into the bones.

## Use the GLB file

The `GLB` button on a motion's page saves the body, the bones and every motion of that creature, baked at 30 frames per second. Animations are named after the motion files. Travel is not baked.

```ts
import { AnimationMixer } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const { scene: model, animations } = await new GLTFLoader().loadAsync("rex.glb");
scene.add(model);

const mixer = new AnimationMixer(model);
const action = (name: string) => mixer.clipAction(animations.find((clip) => clip.name === name)!);

let current = action("walk");
current.play();

function change(name: string) {
  const next = action(name);
  if (next === current) return;
  next.reset().play();
  current.crossFadeTo(next, 0.3, true);
  current = next;
}

function update(delta: number) {
  mixer.update(delta);
}
```

For a motion that does not loop, set `next.setLoop(LoopOnce, 1)` and `next.clampWhenFinished = true`.

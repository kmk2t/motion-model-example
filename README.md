# motion-model-example

**[Open the site](https://kmk2t.github.io/motion-model-example/)** (English and Japanese)

A reference site for 3D skeletons and motions. Pick a creature and a motion to see its bones and the simple body they drive. Motions are plain TypeScript functions evaluated at run time, so `src/lib/` and a creature folder can be copied into a three.js game.

## Usage

```sh
pnpm install
pnpm dev     # open the printed URL, for example #/rex/walk
pnpm check   # type check, motion checks and build
pnpm strip rex walk  # eight side views of a motion in .artifacts/strips/
```

See [docs/adding.md](docs/adding.md) to add motions and creatures, [docs/usage.md](docs/usage.md) to use them in a game and [docs/roadmap.md](docs/roadmap.md) for what may come next.

`?lang=ja` or `?lang=en` picks the language of the site. The build uses relative paths, so `dist/` can be served from any folder.

## Folders

| Folder | Contents |
| --- | --- |
| `src/lib/` | Poses, gait and inverse kinematics, aiming, rig, skin and checks. Depends only on `three`. |
| `src/creatures/<id>/creature.ts` | Name, skeleton tables and body thickness. |
| `src/creatures/<id>/motions/*.ts` | One motion per file. New files show up in the site and the checks by themselves. |
| `src/site/` | The viewer. |
| `tests/` | Checks run on every creature and motion. |

## Conventions

+Y is up, +Z forward, +X left, in metres. Positive pitch tips the front down, positive yaw turns left, positive roll leans left. Lengths inside a motion are written as ratios of the leg length (`rig.leg`).

## Contributing

Issues are welcome, both bug reports and suggestions. Pull requests from outside are not accepted.

## License

[MIT](LICENSE). The licenses of the packages in the published site are in its `THIRD-PARTY-LICENSES` file.

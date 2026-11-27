# Third-party notices

Project source is distributed separately from dependency code. This inventory reflects exact versions in `package-lock.json`. Production builds generate `dist/third-party-licenses.txt` containing the packaged license/notice files for npm packages whose modules appear in browser chunks.

| Package | Locked version | License |
|---|---:|---|
| React and React DOM | 19.3.1 | MIT |
| Three.js | 0.181.2 | MIT |
| React Three Fiber | 9.8.2 | MIT |
| Drei | 10.7.9 | MIT |
| Vite | 7.3.8 | MIT |
| Vite React plugin | 5.2.0 | MIT |
| TypeScript | 5.9.3 | Apache-2.0 |
| tsx | 4.23.15 | MIT |
| three-mesh-bvh | 0.8.3 | MIT |
| meshoptimizer | 0.22.0 | MIT |

The complete lockfile metadata uses MIT, Apache-2.0, BSD-3-Clause, ISC and CC-BY-4.0. The `caniuse-lite` compatibility dataset is CC-BY-4.0. `webgl-constants` 1.1.1 omits the license field in package metadata and ships an MIT LICENSE by Tim van Scherpenzeel. Keep dependency copyright notices with any redistribution. [Publisher package metadata](https://www.npmjs.com/package/webgl-constants)

The GLB uses a Meshopt decoder bundled through Three.js. Blender is a separate GPL-licensed authoring application. SANCTUM includes its own scripts and authoring file but no Blender executable. CSS relies on installed font families only, including Georgia, Times New Roman, PingFang, Microsoft YaHei and Microsoft JhengHei. No font binaries are downloaded or redistributed by the site.

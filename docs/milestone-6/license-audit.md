# Release license audit

Original software has an MIT scope. The project-produced outputs have a separate CC BY 4.0 license. The packaged final GLB has 2,781,688 bytes, with no embedded images or textures. The editable Blender project is 6,951,673 bytes. Both can remain ordinary Git files if the owner enables redistribution. The older GLB remains local only.

Review inputs include procedural modeling scripts, asset inventory, the current production bundle, and npm lockfile metadata. Runtime dependency license texts are produced from the actual Rollup module list. The public bundle includes no locally shipped font binary. See [asset inventory](../../ASSET_LICENSES.md) and [dependency notices](../../THIRD_PARTY_NOTICES.md).

The text corpus contains 24 candidate prayer titles and null bodies, chapter references and separately gated devotional questions. See [content sources](../../CONTENT_SOURCES.md). As reviewed, no full modern prayer translations or Bible translation were included.

The owner delegated the choice. The published original artwork is CC BY 4.0, credited to YanLvLab. See ASSET_LICENSES.md for scope.

Blender 5.2 reopened the authoring file headlessly and found 99 mesh objects, zero external or packed images, zero linked libraries, zero text blocks, zero external file paths and zero external fonts. React Three Fiber 9.8.2 omits its LICENSE in the npm archive, so the build emits the license taken from its [matching upstream version](https://github.com/pmndrs/react-three-fiber/blob/v9.8.2/LICENSE).

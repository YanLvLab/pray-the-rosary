"""Author a Blender scene from SANCTUM's uncompressed GLB.

blender -b --factory-startup --python-exit-code 1 --python build_rosary.py -- source.glb rosary.blend [revision.glb]

Run in a fresh background Blender process. The source and any existing outputs
are preserved. Local front in the GLB (+Z) imports as Blender front (-Y).
"""
import argparse
from array import array
from contextlib import ExitStack
import math
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

import bpy
from mathutils import Matrix, Vector


def parse_paths():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("blend", type=Path)
    parser.add_argument("revision", nargs="?", type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    source = args.source.resolve(strict=True)
    blend = args.blend.resolve()
    revision = args.revision.resolve() if args.revision else None
    if source.suffix.lower() != ".glb" or blend.suffix.lower() != ".blend":
        parser.error("Expected an uncompressed .glb source and a .blend destination.")
    if revision and revision.suffix.lower() != ".glb":
        parser.error("The optional revision must have a .glb extension.")
    for path in (blend, revision):
        if path and path.exists():
            raise FileExistsError(f"Choose a new destination. Already exists: {path}")
    return source, blend, revision


def bead_names():
    return {f"{segment}-{suffix}"
            for segment, count in [("intro", 3)] + [(f"decade-{i}", 10) for i in range(1, 6)]
            for suffix in ["our-father"] + [f"hail-{n}" for n in range(1, count + 1)]}


def validate_beads(meshes):
    expected = bead_names()
    tagged = {o.name for o in meshes if "beadId" in o or o.name.startswith(("intro-", "decade-"))}
    if tagged != expected:
        raise ValueError(f"Bead IDs differ. Missing {sorted(expected - tagged)}, extra {sorted(tagged - expected)}")
    for o in meshes:
        if o.name in expected and o.get("beadId", o.name) != o.name:
            raise ValueError(f"Object/metadata ID mismatch on {o.name}")
    return expected


def preserve_world_geometry(o):
    # Keep sculpt mesh coordinates local to the same object origin. A shared
    # source mesh must be detached before a bead-specific scale is baked in.
    if all(abs(s - 1) < 1e-7 for s in o.scale):
        return
    if min(o.scale) <= 0:
        raise ValueError(f"Check mirrored or singular object {o.name} before authoring.")
    mesh = o.data
    if mesh.users > 1:
        mesh = o.data = mesh.copy()
    world = o.matrix_world.copy()
    probes = sorted({0, len(mesh.vertices)//2, len(mesh.vertices)-1})
    sample = [world @ mesh.vertices[i].co for i in probes]
    child_world = [(child, child.matrix_world.copy()) for child in o.children]
    scale_matrix = Matrix.Diagonal((*o.scale, 1))
    normals = None
    if mesh.has_custom_normals:
        normal_matrix = scale_matrix.to_3x3().inverted().transposed()
        normals = [(normal_matrix @ n.vector).normalized() for n in mesh.corner_normals]
    mesh.transform(scale_matrix, shape_keys=True)
    if normals:
        mesh.normals_split_custom_set(normals)
    mesh.update()
    o.scale = (1, 1, 1)
    bpy.context.view_layer.update()
    for child, matrix in child_world:
        child.matrix_world = matrix
    bpy.context.view_layer.update()
    if (o.matrix_world.translation - world.translation).length > 1e-5:
        raise ValueError(f"Origin moved during scale bake: {o.name}")
    if any((o.matrix_world @ mesh.vertices[i].co - v).length > 1e-5 for i, v in zip(probes, sample)):
        raise ValueError(f"Geometry moved during scale bake: {o.name}")


def validate_surface(o):
    mesh = o.data
    if not mesh.vertices or not mesh.polygons:
        raise ValueError(f"Empty sculpt mesh: {o.name}")
    if not mesh.uv_layers or not mesh.materials or any(m is None for m in mesh.materials):
        raise ValueError(f"Missing UV or material assignment on {o.name}")
    if any(p.material_index >= len(mesh.materials) for p in mesh.polygons):
        raise ValueError(f"Invalid material slot on {o.name}")
    normals = array("f", [0]) * (3 * len(mesh.corner_normals))
    mesh.corner_normals.foreach_get("vector", normals)
    if not normals or not all(map(math.isfinite, normals)):
        raise ValueError(f"Missing or invalid normals on {o.name}")
    for uv in mesh.uv_layers:
        coords = array("f", [0]) * (2 * len(uv.uv))
        uv.uv.foreach_get("vector", coords)
        if not coords or not all(map(math.isfinite, coords)):
            raise ValueError(f"Invalid UV data on {o.name}")


def collection(parent, name):
    result = bpy.data.collections.new(name)
    parent.children.link(result)
    return result


def organise(imported, expected):
    root = collection(bpy.context.scene.collection, "SANCTUM | Antique rosary")
    parts = {key: collection(root, key) for key in (
        "Beads | 59 independent stones", "Goldsmithing | chain and bead caps",
        "Medal | Marian relief", "Crucifix | walnut, silver and gold", "Assembly | transformations")}
    for o in imported:
        ancestors = set()
        ancestor = o
        while ancestor:
            ancestors.add(ancestor.name.lower())
            ancestor = ancestor.parent
        if o.name in expected:
            destination = parts["Beads | 59 independent stones"]
        elif "crucifix" in ancestors:
            destination = parts["Crucifix | walnut, silver and gold"]
        elif "central-medal" in ancestors:
            destination = parts["Medal | Marian relief"]
        elif o.type == "MESH":
            destination = parts["Goldsmithing | chain and bead caps"]
        else:
            destination = parts["Assembly | transformations"]
        for c in list(o.users_collection):
            c.objects.unlink(o)
        destination.objects.link(o)
        if o.type == "EMPTY":
            o.empty_display_type = "PLAIN_AXES"
            o.empty_display_size = .045
    return root


def studio(objects):
    scene = bpy.context.scene
    parent = collection(scene.collection, "Studio | camera and softboxes")
    world = bpy.data.worlds.new("Warm charcoal studio")
    scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (.10, .09, .085, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = .45
    corners = [o.matrix_world @ Vector(corner) for o in objects for corner in o.bound_box]
    low = Vector([min(v[i] for v in corners) for i in range(3)])
    high = Vector([max(v[i] for v in corners) for i in range(3)])
    target = (high + low) * .5
    size = max(high.x - low.x, high.z - low.z) * 1.13
    camera_data = bpy.data.cameras.new("Catalog portrait")
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = size
    camera = bpy.data.objects.new("Catalog portrait", camera_data)
    parent.objects.link(camera)
    camera.location = target + Vector((0, -14, 0))
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = camera
    for name, location, power, tint, width, height in [
        ("Warm key", (-4,-5,5), 750, (1,.81,.66), 3.2,5),
        ("Cool fill", (3,-4,1), 480, (.72,.81,1), 1.8,5),
        ("Gold edge", (2,.6,4), 680, (1,.82,.61), 1,4)]:
        light = bpy.data.lights.new(name, "AREA")
        light.energy, light.color, light.shape = power, tint, "RECTANGLE"
        light.size, light.size_y = width, height
        o = bpy.data.objects.new(name, light)
        parent.objects.link(o)
        o.location = target + Vector(location)
        o.rotation_euler = (target - o.location).to_track_quat("-Z","Y").to_euler()
    scene.render.resolution_x, scene.render.resolution_y = 1000, 1200
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                space = area.spaces.active
                space.shading.type = "MATERIAL"
                space.overlay.show_overlays = False
                space.region_3d.view_distance = size * 1.32
                space.region_3d.view_location = target
                space.region_3d.view_rotation = camera.rotation_euler.to_quaternion()
                space.region_3d.view_perspective = "ORTHO"


def build():
    source, blend, revision = parse_paths()
    if not bpy.app.background:
        raise RuntimeError("Run this builder in a fresh background Blender process.")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    result = bpy.ops.import_scene.gltf(filepath=str(source))
    if "FINISHED" not in result:
        raise RuntimeError(f"GLB import failed: {result}")
    imported = list(bpy.context.scene.objects)
    meshes = [o for o in imported if o.type == "MESH"]
    expected = validate_beads(meshes)
    for o in meshes:
        preserve_world_geometry(o)
        validate_surface(o)
    organise(imported, expected)
    studio(meshes)
    bpy.ops.object.select_all(action="DESELECT")
    focus = next((o for o in meshes if "thorax" in o.name.lower()), bpy.data.objects["intro-our-father"])
    bpy.context.view_layer.objects.active = focus
    focus.select_set(True)

    # Write temp files on the destination filesystem first. Hard-linking publishes
    # a complete file atomically and fails if a destination appeared concurrently.
    outputs = []
    with ExitStack() as stack:
        for dst in [p for p in (blend, revision) if p]:
            dst.parent.mkdir(parents=True, exist_ok=True)
            tmp = Path(stack.enter_context(TemporaryDirectory(dir=dst.parent))) / dst.name
            if dst == blend:
                result = bpy.ops.wm.save_as_mainfile(filepath=str(tmp), compress=True, copy=True)
            else:
                bpy.ops.object.select_all(action="DESELECT")
                for obj in imported:
                    if obj.type in {"MESH", "EMPTY"}:
                        obj.select_set(True)
                result = bpy.ops.export_scene.gltf(filepath=str(tmp), export_format="GLB",
                    use_selection=True, export_cameras=False, export_lights=False,
                    export_yup=True, export_extras=True, export_normals=True, export_texcoords=True)
            if "FINISHED" not in result or not tmp.is_file():
                raise RuntimeError(f"Writing failed for {dst}")
            outputs.append((tmp, dst))
        for tmp, dst in outputs:
            os.link(tmp, dst)
            print(f"SANCTUM wrote {dst} ({dst.stat().st_size:,} bytes)")
    print(f"SANCTUM validated {len(expected)} independently named beads and {len(meshes)} mesh objects.")


if __name__ == "__main__":
    build()


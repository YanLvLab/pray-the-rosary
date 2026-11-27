// Bake short-range contact occlusion into the cast surfaces. This runs once in
// the workshop, so eye sockets and recessed filigree need no runtime SSAO pass.
export function shadeCastings(T, MeshBVH, group, reach) {
  const position = [], index = [], surfaces = []
  group.updateMatrixWorld(true)
  group.traverse(object => {
    if (!object.isMesh) return
    surfaces.push(object)
    const geometry = object.geometry
    const p = geometry.attributes.position
    const offset = position.length / 3
    const point = new T.Vector3()
    for (let i = 0; i < p.count; i++) {
      point.fromBufferAttribute(p, i).applyMatrix4(object.matrixWorld)
      position.push(point.x, point.y, point.z)
    }
    if (geometry.index) for (const i of geometry.index.array) index.push(i + offset)
    else for (let i = 0; i < p.count; i++) index.push(i + offset)
  })
  const casting = new T.BufferGeometry()
  casting.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  casting.setIndex(index)
  const tree = new MeshBVH(casting)
  const samples = Array.from({length:20}, (_, i) => {
    const radius = Math.sqrt((i + .5) / 20)
    return [radius*Math.cos(i*2.39996),radius*Math.sin(i*2.39996),Math.sqrt(1-radius*radius)]
  })
  const ray = new T.Ray(), p = new T.Vector3(), n = new T.Vector3()
  const tangent = new T.Vector3(), bitangent = new T.Vector3()
  for (const object of surfaces) {
    const g = object.geometry
    const positions = g.attributes.position, colors = g.attributes.color
    const rgb = new Float32Array(positions.count * 3)
    const normalMatrix = new T.Matrix3().getNormalMatrix(object.matrixWorld)
    for (let i = 0; i < positions.count; i++) {
      p.fromBufferAttribute(positions, i).applyMatrix4(object.matrixWorld)
      n.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(normalMatrix).normalize()
      tangent.set(0,1,0)
      if (Math.abs(n.y) > .95) tangent.set(1,0,0)
      tangent.cross(n).normalize()
      bitangent.crossVectors(n, tangent)
      ray.origin.copy(p).addScaledVector(n, .00045)
      let occlusion = 0
      for (const [x,y,z] of samples) {
        ray.direction.copy(n).multiplyScalar(z).addScaledVector(tangent,x).addScaledVector(bitangent,y)
        const hit = tree.raycastFirst(ray,T.DoubleSide,.00035,reach)
        if (hit) occlusion += (1 - hit.distance / reach) ** 2
      }
      const gain = 1 - .73 * occlusion / samples.length
      rgb[i*3] = (colors?.getX(i) ?? 1) * gain
      rgb[i*3+1] = (colors?.getY(i) ?? 1) * gain
      rgb[i*3+2] = (colors?.getZ(i) ?? 1) * gain
    }
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    object.material.vertexColors = true
  }
  casting.dispose()
}

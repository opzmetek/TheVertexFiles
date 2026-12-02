import {} from "barrel"
import { Euler, Matrix4 } from 'three';

class Bone {
   constructor (id) {
      this.id = World.enemyMesh.addInstance(id);
      this.children = [];
      this.parent = null;
      this.rotation = new Euler(0, 0, 0);
      this.transform = new Matrix4();
      this.world = new Matrix4();
   }
   update (world) {
      this.transform.makeRotationFromEuler(this.rotation);
      this.world.multiplyMatrices(world, this.transform);
      World.enemyMesh.setMatrixAt(this.id, this.world);
      this.children.forEach(c=>c.update(this.world));
   }
}

export function animate(e) {
   
}

export function constructEnemy(t) {
   const {root, meshes, graph} = t;
   const bones = [];
   function traverse(n, parent) {
      const bone = new Bone(n.id);
      bones[n.i] = bone;
      bone.parent = parent;
      parent?.children.push(bone);
      n.c.forEach(b => traverse(b, bone));
   }
   traverse(graph[root], null);
   return {bones, root: bones[root]};
}

export function construct(o) {
  const meshes = o.meshes;
  const graph = [];
  o.meshes.forEach((m, i) => {
     const id = World.enemyMesh.addGeometry(m.geometry);
     graph[i] = {c: [], i, id};
  });
  let root = -1;
  o.parents.forEach((p, i) =>{
    if (p===-1) root = i;
    else graph[p].c.push(graph[i]);
  });
  return {root, meshes, graph};
}

function smoothstep(tt) {
  const t = Math.abs(tt % 2 - 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

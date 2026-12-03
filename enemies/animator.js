import { World } from "barrel"
import { Euler, Matrix4 } from 'three';

class Bone {
   constructor (id, anims) {
      this.id = World.enemyMesh.addInstance(id);
      this.animations = anims;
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
   remove() {
      World.enemyMesh.deleteInstance(this.id);
      this.children.forEach(c=>c.remove());
   }
   animate(i, time) {
      const anim = this.animations[i];
      const total = anim.duration + anim.offset;
      const dur = anim.duration;
      const t = smoothstep(time, total, offset, dur);
      const np = anim.minPitch, dp = anim.maxPitch - np, ny = anim.minYaw, dy = anim.maxYaw - ny, nr = anim.minRoll, dr = anim.maxRoll - nr;
      this.rotation.set(np + t * dp, ny + t * dy, nr + t * dr);
      this.children.forEach(c=>c.animate(i, time));
   }
}

export function animate(e, time) {
   e.root.animate(e.activeAnimation, time);
   e.root.update(e.matrix);
}

export function constructEnemy(t) {
   const {root, meshes, graph} = t;
   const bones = [];
   function traverse(n, parent) {
      const bone = new Bone(n.id, n.animations);
      bones[n.i] = bone;
      bone.parent = parent;
      parent?.children.push(bone);
      n.c.forEach(b => traverse(b, bone));
   }
   traverse(graph[root], null);
   return { bones, root: bones[root] };
}

export function construct(o) {
  const meshes = o.meshes;
  const graph = [];
  o.meshes.forEach((m, i) => {
     const id = World.enemyMesh.addGeometry(m.geometry);
     graph[i] = { c: [], i, id, animations: m.animations };
  });
  let root = -1;
  o.parents.forEach((p, i) =>{
    if (p===-1) root = i;
    else graph[p].c.push(graph[i]);
  });
  return { root, meshes, graph};
}

function smoothstep(time, total, offset, dur) {
  const t = Math.abs(Math.max(0, Math.min(1, (time % total - offset) / dur)) * 2 - 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

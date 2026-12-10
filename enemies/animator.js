import { World } from "barrel"
import { Quaternion, Matrix4, Vector3 } from 'three';

const scaleTmp = new Vector3(1, 1, 1);

class Bone {
   constructor (id, anims, offset, e) {
      this.id = World.enemyMesh.addInstance(id);
      World.enemyMap.set(this.id, e);
      World.enemyMesh.setVisibleAt(this.id, true);
      this.animations = anims;
      this.children = [];
      this.parent = null;
      this.rotation = new Quaternion();
      this.transform = new Matrix4();
      this.world = new Matrix4();
      this.offset = offset;
   }
   update (world) {
      this.transform.compose(this.offset, this.rotation, scaleTmp);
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
      const t = smoothstep(time, anim.total, anim.offset, anim.duration);
      this.rotation.slerpQuaternions(anim.min, anim.max, t);
      this.children.forEach(c=>c.animate(i, time));
   }
   setVisible(v) {
      World.enemyMesh.setVisibleAt(this.id, v);
      this.children.forEach(c=>c.setVisible(v));
   }
}

export function animate(e, time) {
   e.setVisible(true);
   e.mesh.animate(e.activeAnimation, time);
   e.mesh.update(e.matrix);
}

export function constructEnemy(t, e) {
   const {root, meshes, graph} = t;
   const bones = [];
   function traverse(n, parent) {
      const bone = new Bone(n.id, n.animations, n.offset, e);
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
     graph[i] = { c: [], i, id, animations: m.animations, offset: m.offset };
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

import {rnd, Enemy, World, Game, constructEnemy} from "barrel";
import { Vector3 } from "three";

export function spawnEnemy(id){
  const template = Game.objects[id];
  if(!template){
    console.warn(Game.objects, id);
    return;
  }
  const x = rnd(World.box.min.x,World.box.max.x);
  const z = rnd(World.box.min.z,World.box.max.z);
  const y = World.mesh.heightmap.get(z,x)+1;
  const e = new Enemy(id, World.mesh, new Vector3(x, y, z), World.yaw.position);
  const { bones, root } = constructEnemy(template, e);
  e.bones = bones;
  e.mesh = root;
  World.enemies.push(e);
}

export function spawn(){
  let result = -1;
  let acc = 0;
  const keys = Object.keys(Game.lvl.enemies);
  const weights = keys.map(Number);
  let sum = weights.reduce((acc,val)=>acc+val,0);
  let idx = rnd(0,sum);
  for(let i=0; i<weights.length; i++){
    if(acc <= idx && idx < acc + weights[i]){
      result = i;
      break;
    }
    acc += weights[i];
  }
  const chosenEnemyKey = keys[result];
  const template = Game.lvl.enemies[chosenEnemyKey];
  spawnEnemy(template);
}

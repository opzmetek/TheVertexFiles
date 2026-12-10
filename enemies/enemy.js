import { Game, World, EnemyAI, StaticTargetAI, mixins, explode } from "barrel";
import { Matrix4, Sphere, Vector3 } from "three"

export class Enemy{
  constructor(name,tMesh,pos,target){
    this.name = name;
    this.p = pos;
    const meta = Game.manifest.enemies[name];
    if(!meta)console.error("No enemy found:",name);
    this.maxHp = this.hp = meta.maxHP??100;
    this.maxJump = meta.maxJump??30;
    this.speed = meta.speed??20;
    this.size = meta.size??1;
    this.halfSize = this.size/2;
    this.ai = new ((meta.ai??[]).reduce((cls, m)=>mixins[m](cls), EnemyAI))(tMesh, this, target);
    if(meta.inject&&typeof meta.inject==="object"){
      Object.assign(this.ai,meta.inject);
    }
    this.r=null;
    this.m=null;
    this.meta = meta;
    this.mat = new Matrix4();
    this.activeAnimation = 0;
    this.sphere = new Sphere(pos, 3);
  }
  
  move(dt, exp98) {
    this.ai.move(dt, exp98);
  }

  get matrix() {
    return this.mat.makeTranslation(this.p);
  }

  damage(dmg) {
    this.hp -= dmg;
    if (this.hp <= 0) {
      const idx = World.enemies.indexOf(this);
      if (idx >= 0) {
        if (idx === World.enemies.length - 1) World.enemies.pop();
        else World.enemies[idx] = World.enemies.pop();
      }
      this.p.addY(2);
      explode(this.p, Game.UP, 5, 2);
      explode(this.p, Game.DOWN, 5, 2);
      this.mesh.remove();
    }
  }

  setVisible(v) {
    if (this.visible !== v) {
      this.mesh.setVisible(v);
    }
  }
}

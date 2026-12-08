import {World, Game, Player, PlayerConfig, DDARaycast, Animation, raycaster, explode, on, initBullet} from "barrel";
import {Vector3, Vector2, Ray} from "three";

const MIN_FOV = 4;
let bulletTemplate;
const direction = new Vector3();
const temp = new Vector3();
const hits = [];
let playerShooting = false;
const mouse = new Vector2();
let lastShootTime = 0;

on("shootstart",screen=>{
  const max = 1/Player.gun[0].fireRate;
  Game.camera.getWorldDirection(direction);
  if (Player.gun[0].type==="machine") playerShooting = true;
  if(Player.gun[0].type === "pistol" && checkPlayerShoot()) {
    playerShoot();
    lastShootTime = 0;
    Game.shake += 0.07;
  }
  else if(Player.gun[0].type === "sniper" && checkPlayerShoot()) {
    playerShooting = true;
    Animation.delete("player_sniper_zoom");
    Animation.delete("player_sniper_reset");
    const startFov = Game.camera.fov;
    Animation.register("player_sniper_zoom", {
      duration: 2000,
      easing: Animation.Quad,
      easeType: Animation.Out,
      setter: t=>{
        Game.camera.fov = MIN_FOV + (startFov - MIN_FOV) * (1 - t);
        Game.otherState.sensivityMultiplier = Game.camera.fov * (MIN_FOV / Game.setup.fov);
        Game.camera.updateProjectionMatrix();
      }
    });
  }
});

on("shootmove", screen=>{
  Game.camera.getWorldDirection(direction);
});

on("shootend", ()=>{
  if(Player.gun[0].type === "machine") playerShooting = false;
  else if(Player.gun[0].type === "sniper" && playerShooting) {
    Animation.delete("player_sniper_zoom");
    Animation.delete("player_sniper_reset");
    const startFov = Game.camera.fov;
    Animation.register("player_sniper_reset", {
      duration: 300,
      easing: Animation.Quad,
      easeType: Animation.Out,
      setter: t=>{
        Game.camera.fov = startFov + (Game.setup.fov - startFov) * t;
        Game.otherState.sensivityMultiplier = Game.camera.fov * (MIN_FOV / Game.setup.fov);
        Game.camera.updateProjectionMatrix();
      }
    });
    Game.shake += 0.3;
    playerShoot();
  }
});

function checkPlayerShoot(){
  const max = 1 / Player.gun[0].fireRate;
  const now = performance.now();
  if ((now - lastShootTime) * 0.001 > max) {
    lastShootTime = now;
    return true;
  }
  return false;
}

export function tryPlayerShoot() {
  if (Player.gun[0].type==="machine" && checkPlayerShoot()) playerShoot();
}

export function playerShoot(){
  Game.camera.getWorldPosition(temp);
  const ray = new Ray(temp, direction);
  const hit = DDARaycast(World.mesh, ray, 0, 1000);
  const out = [];
  testEnemies(ray, hit.distance, out);
  const dist = penetrateEnemies(out, 100, 100) ?? hit.distance;
  initBullet(dist, 300, direction, temp);
}

export function shoot(pos, speed){
  const dir = temp.subVectors(World.yaw.position, pos).normalize();
  const ray = new Ray(pos, dir);
  const hit = DDARaycast(World.mesh, ray, 0, 1000);
  const dist = enemyHit(ray, hit.distance);
  initBullet(dist, speed, dir, pos);
}

const tempVec = new Vector3();

function testEnemies(ray, len, out){
  const sql = 16;
  for(const enemy of World.enemies){
    tempVec.subVectors(enemy.p, ray.origin);
    const t = tempVec.dot(ray.direction);
    if(t<-4||t>len+4||tempVec.lengthSq()-t*t>sql) continue;
    hits.length = 0;
    raycaster.ray = ray;
    raycaster.near = 0;
    raycaster.far = len;
    raycaster.intersectObject(enemy.m, true, hits);
    if(hits[0]){
      enemy.shoot_testEnemies_dist = hits[0].distance;
      out.push(enemy);
    }
  }
}

function penetrateEnemies(enemies, penetration, dmg){
  enemies.sort((a,b)=>a.shoot_testEnemies_dist-b.shoot_testEnemies_dist);
  for(const e of enemies){
    penetration -= e.maxHp;
    if(penetration<0)return e.shoot_testEnemies_dist;
    else e.damage(dmg);
  }
  return enemies[enemies.length - 1]?.shoot_testEnemies_dist;
}

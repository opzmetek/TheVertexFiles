import {Game, Player, World, Audio, importVRX, construct} from "barrel";
import {Group, AxesHelper, SkeletonHelper, Matrix4, Frustum} from "three";

export function getByPath(obj,path,stepsUp=0){
  const p=path.split('.');
  return (stepsUp>0?p.slice(0,-stepsUp):p).reduce((acc, key) => acc?.[key], obj);
}

export function rnd(min,max){
  return min+Math.floor(Math.random()*(max-min));
}

export function di(n){
  return document.getElementById(n);
}

export async function loadAll(arr,loader,prefix = "",suffix = "", objects){
  for(const o of arr){
    const array = (await loadOne(prefix+o+suffix, loader));
    objects[o] = array;
  }
  return objects;
}

export async function loadOne(o,loader){
  if(loader)loader.textContent=("From "+o);
  console.log(o);
  const v = await importVRX(o);
  return construct(v);
}

export function remove(m){
  World.scene.remove(m);
  if(m.childern)m.childern.forEach(c=>remove(c));
}

export function destroyThree({ scene, renderer, camera }) {
  if (scene) {
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();
    function traverse(object) {
      if (object.geometry) {
        geometries.add(object.geometry);
      }
      if (object.material) {
        const mats = Array.isArray(object.material) ? object.material : [object.material];
        mats.forEach(material => { materials.add(material) });
      }
      object.skeleton?.dispose();
      object.dispose();
    }
    scene.traverse(traverse);
    World.worldScene.traverse(traverse);
    World.enemyScene.traverse(traverse);
    geometries.forEach(g => g.dispose());
    materials.forEach(m => m.dispose());
    scene.clear();
    World.worldScene?.clear();
    World.enemyScene?.clear();
  }
}

export function showDebug() {
  const axesHelper = new AxesHelper(1);
  axesHelper.position.set(0, 2, 0);
  World.scene.add(axesHelper);
  const skeletonHelper = new SkeletonHelper(World.mesh);
  World.scene.add(skeletonHelper);
  if(Game.mobile){
    const origWarn = console.warn;
    const origError = console.error;
    console.warn = function (...args) {
      alert("WARN:\n" + args.join(" "));
      origWarn.apply(console, args);
    };
    console.error = function (...args) {
      alert("ERROR:\n" + args.join(" "));
      origError.apply(console, args);
    };
    window.onerror = function (message, source, lineno, colno, error) {
      alert("EXCEPTION:\n" + message + "\n" + source + ":" + lineno + ":" + colno);
    };
    window.onunhandledrejection = function (event) {
      alert("UNHANDLED PROMISE:\n" + event.reason);
    };
  }
  return { axesHelper, skeletonHelper };
}

const frustum = new Frustum();
const mat = new Matrix4();

export function getCameraFrustum() {
  mat.multiplyMatrices(Game.camera.projectionMatrix, Game.camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(mat);
  return frustum;
}

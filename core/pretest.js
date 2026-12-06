import { RGBAFormat, HalfFloatType, FloatType, Scene, BufferGeometry, Mesh, LinearFilter, ClampToEdgeWrapping, Camera, Float32BufferAttribute, WebGLRenderTarget } from "three"
import { Game, World, GridRenderMaterial } from "barrel"

let renderTarget, gtex, quadGeom, quadCam, quadMat, quadScene;

export function initPretest() {
  const width = Math.floor(window.innerWidth * window.devicePixelRatio);
  const height = Math.floor(window.innerHeight * window.devicePixelRatio);
  const buffer = new Float32Array(width * height * 4);
  renderTarget = new WebGLRenderTarget(width, height, {
    format: RGBAFormat,
    type: FloatType,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    wrapS: ClampToEdgeWrapping,
    wrapT: ClampToEdgeWrapping,
    generateMipmaps: false,
    depthBuffer: true,
    stencilBuffer: false,
  });

  gtex = renderTarget.texture;
  quadScene = new Scene();
  quadGeom = new BufferGeometry();
  quadCam = new Camera();
  quadGeom.setAttribute('position',
    new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1,  3, 0], 3)
  );
  quadMat = GridRenderMaterial(World.colors[0], World.colors[1], gtex);
  quadScene.add(new Mesh(quadGeom, quadMat));
}

export function setThickness(val) {
    quadMat.uniforms.thickness.value = val;
}

function renderWorld(r) {
  r.clear(true, true, true);
  r.render(World.worldScene, Game.camera);
}

function renderDrawWorld(r) {
  r.render(quadScene, quadCam);
}

function renderEntities(r) {
  r.render(World.enemyScene, Game.camera);
}

function renderScene(r) {
  r.render(World.scene, Game.camera);
}

export function render() {
  const r = Game.renderer;
  r.autoClear = false;
  r.setRenderTarget(renderTarget);
  renderWorld(r);
  r.setRenderTarget(null);
  renderDrawWorld(r);
  renderEntities(r);
}

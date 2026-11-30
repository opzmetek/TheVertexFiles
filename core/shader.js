import {ShaderMaterial, Color, DoubleSide, FrontSide, BackSide, AlwaysDepth} from "three";

const DEF_SQ_SIZE = 1.465138;

const gridCore = `
    vec3 gpos = pos + vec3(0.014, -0.012, 0.046);
    /*float dXx = abs(dFdx(pos.x));
    float dYx = abs(dFdy(pos.x));
    float dXy = abs(dFdx(pos.y));
    float dYy = abs(dFdy(pos.y));
    float dXz = abs(dFdx(pos.z));
    float dYz = abs(dFdy(pos.z));

    vec3 width = vec3(max(max(dXx, dYx) * 2.5 * thickness, 0.00001), max(max(dXy, dYy) * 2.5 * thickness, 0.00001), max(max(dXz, dYz) * 2.5 * thickness, 0.00001));*/
    vec4 p0 = (mvp * vec4(pos, 1.0));
    vec4 p1x = (mvp * vec4(pos+vec3(1.0,0.0,0.0), 1.0));
    vec4 p1y = (mvp * vec4(pos+vec3(0.0,1.0,0.0), 1.0));
    vec4 p1z = (mvp * vec4(pos+vec3(0.0,0.0,1.0), 1.0));
    vec3 width = vec3(abs(p0.xyz / p0.w - p1x.xyz / p1x.w).x, abs(p0.xyz/p0.w - p1y.xyz/p1y.w).y, abs(p0.xyz/p0.w - p1z.xyz/p1z.w).z) * 0.01;

    float rem = fract(gpos.x / squareSize) * squareSize;
    float alphaX = 1.0 - smoothstep(0.0, width.x, rem) + 1.0 - smoothstep(0.0, width.x, squareSize - rem);

    rem = fract(gpos.y / squareSize) * squareSize;
    float alphaY = 1.0 - smoothstep(0.0, width.y, rem) + 1.0 - smoothstep(0.0, width.y, squareSize - rem);

    rem = fract(gpos.z / squareSize) * squareSize;
    float alphaZ = 1.0 - smoothstep(0.0, width.z, rem) + 1.0 - smoothstep(0.0, width.z, squareSize - rem);

    float alpha = clamp(alphaX + alphaY + alphaZ, 0.0, 1.0);
`;

export const GridMaterial = (bc = 0x000000,lineColor = 0xffa500,squareSize = DEF_SQ_SIZE) => new ShaderMaterial({
  uniforms: {
    lineColor: { value: new Color(lineColor) },
    squareSize: { value: squareSize },
    thickness: { value: 1.0 },
    baseColor: { value: new Color(bc) }
  },
  side: DoubleSide,
  depthWrite: true,
  depthTest: true,
  vertexShader: `
    varying vec3 vWorldPos;
    varying mat4x4 mvp;
    void main() {
      vWorldPos = position;
      mvp = projectionMatrix * modelViewMatrix;
      vec4 p = mvp * vec4(position, 1.0);
      gl_Position = p;
    }
  `,
  fragmentShader: `
precision highp float;
uniform float squareSize;
uniform float thickness;
uniform vec3 lineColor;
uniform vec3 baseColor;
varying vec3 vWorldPos;
varying mat4x4 mvp;

void main() 
{
    vec3 pos = vWorldPos;
    vec3 color = lineColor;
    ${gridCore}
    gl_FragColor = vec4(mix(baseColor,color, alpha),1.0);
}
  `,
});

export const GridOptiMaterial = () => new ShaderMaterial({
  side: BackSide,
  vertexShader: `
    varying vec3 vWorldPos;
    void main() {
      vec4 pos = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      vWorldPos = position;
      gl_Position = pos;
    }`,
  depthTest: true,
  depthWrite: true,
  fragmentShader: `
    precision highp float;
    varying vec3 vWorldPos;
    void main() {
      gl_FragColor = vec4(vWorldPos.xyz, gl_FragCoord.z);
    }
  `
});

export const GridRenderMaterial = (color1, color2, tex) => new ShaderMaterial({
    uniforms: {
        lineColor: { value: new Color(color1) },
        baseColor: { value: new Color(color2) },
        thickness: { value: 1.0 },
        squareSize: { value: DEF_SQ_SIZE },
        tDiffuse: { value: tex }
    },
    vertexShader: `
      varying vec2 vUv;
      varying mat4x4 mvp;
      void main() {
        vUv = position.xy * 0.5 + 0.5;
        mvp = projectionMatrix * modelViewMatrix;
        gl_Position = vec4(position, 1.0);
      }
    `,
    depthTest: true,
    depthFunc: AlwaysDepth,
    depthWrite: true,
    fragmentShader: `
      precision highp float;
      uniform float squareSize;
      uniform float thickness;
      uniform vec3 lineColor;
      uniform vec3 baseColor;
      uniform sampler2D tDiffuse;
      varying vec2 vUv;
      varying mat4x4 mvp;
      void main() {
        vec4 position = texture2D(tDiffuse, vUv);
        vec3 pos = position.xyz;
        vec3 color = lineColor;
        if (position.w == 0.0) {
          color = baseColor;
          gl_FragDepth = 1.0;
        } else gl_FragDepth = position.w;
        ${gridCore}
        gl_FragColor = /*vec4(mix(baseColor, color, alpha), 1.0);*/ vec4(alphaX, alphaY, alphaZ, 1.0);
      }
    `
});

export function BillboardMaterial(color = 0xffffff) {
    return new THREE.ShaderMaterial({

        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,

        uniforms: {
            uColor: { value: new THREE.Color(color) },
            uSize: { value: 1.0 },
        },

        vertexShader: `
            attribute vec3 position;
            attribute vec2 uv;

            uniform mat4 modelMatrix;
            uniform mat4 viewMatrix;
            uniform mat4 projectionMatrix;

            uniform float uSize;

            varying vec2 vUv;

            void main() {

                vUv = uv;
                vec3 pos = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;

                vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
                vec3 camUp    = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

                vec2 quad = position.xy * uSize;

                vec3 worldPos = pos + camRight * quad.x + camUp * quad.y;

                gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
            }
        `,

        fragmentShader: `
            precision mediump float;

            uniform vec3 uColor;
            varying vec2 vUv;

            void main() {
                float dist = length(vUv - 0.5);
                float alpha = 1.0 - smoothstep(0.4, 0.5, dist);
                gl_FragColor = vec4(uColor, alpha);
            }
        `
    });
}


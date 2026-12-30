import * as T from 'three'
import type { Block } from './voxel'

// Each pair of opposite faces gets its own four corner occlusion values.
// Bake the assembled shape once, fading contact shade as the parts separate.
export function bakeContacts(geometry: T.BoxGeometry, blocks: Block[], all: Map<string,Block>) {
  for (let axis=0; axis<3; axis++) {
    for (const side of [-1,1]) {
      const data = new Float32Array(blocks.length*4)
      blocks.forEach(({p},index) => {
        const q = p.slice()
        q[axis] = p[axis]! + side
        const a = (axis+1)%3, b = (axis+2)%3
        for (let i=0; i<4; i++) {
          q[a] = p[a]! + (i%2 ? 1 : -1)
          q[b] = p[b]!
          const left = Number(all.has(q.join()))
          q[b] = p[b]! + (i>=2 ? 1 : -1)
          const corner = Number(all.has(q.join()))
          q[a] = p[a]!
          const right = Number(all.has(q.join()))
          data[index*4+i] = 1 - (left+right+corner)*.132
        }
      })
      geometry.setAttribute('contact' + (axis*2 + Number(side>0)), new T.InstancedBufferAttribute(data,4))
    }
  }
}

export function portraitMaterial(core: boolean) {
  return new T.ShaderMaterial({
    defines: core ? { CORE: 1 } : {},
    uniforms: {
      lens:{value:new T.Vector3()}, time:{value:0}, debug:{value:false},
      visor:{value:null},
      lightLevel:{value:0}, apart:{value:0}, selected:{value:-1},
    },
    vertexShader: `
      #ifndef CORE
      attribute vec4 contact0, contact1, contact2, contact3, contact4, contact5;
      attribute vec2 displayCell;
      varying vec2 screenUV;
      #endif
      uniform float apart;
      uniform int selected;
      varying vec3 tint, n, local;
      varying vec2 tex;
      varying float occlusion, pick;
      void main(){
        vec4 point = instanceMatrix * vec4(position,1.);
        local = point.xyz;
        tex = uv;
        n = normalize(normalMatrix * mat3(instanceMatrix) * normal);
        tint = instanceColor;
        pick = gl_InstanceID == selected ? 1. : 0.;
        occlusion = 1.;
        #ifndef CORE
          screenUV = normal.z>.99 ? (displayCell+vec2(uv.x,1.-uv.y))/vec2(11.,5.) : vec2(-1.);
          vec3 v = vec3(position.x,-position.y,position.z);
          vec4 ao;
          vec2 ab;
          if (abs(normal.x)>.5) { ao = normal.x>0. ? contact1:contact0; ab=v.yz; }
          else if (abs(normal.y)>.5) { ao = normal.y>0. ? contact2:contact3; ab=v.zx; }
          else { ao = normal.z>0. ? contact5:contact4; ab=v.xy; }
          occlusion = mix(ao[(ab.x>0.?1:0)+(ab.y>0.?2:0)],1.,apart);
        #endif
        gl_Position = projectionMatrix * modelViewMatrix * point;
      }
    `,
    fragmentShader: `
      #ifndef CORE
      uniform sampler2D visor;
      varying vec2 screenUV;
      #endif
      uniform vec3 lens;
      uniform float time;
      uniform float lightLevel;
      uniform bool debug;
      varying vec3 tint, n, local;
      varying vec2 tex;
      varying float occlusion, pick;
      void main(){
        float radius = length(gl_FragCoord.xy - lens.xy);
        vec2 edge = min(tex,1.-tex);
        vec2 pixel = edge / max(fwidth(tex),vec2(.00001));
        float line = 1.-smoothstep(.1,1.35,min(pixel.x,pixel.y));
        vec3 color;
        #ifdef CORE
          if(radius > lens.z) discard;
          float pulse = pow(max(0.,cos(dot(local,vec3(.86,.67,.74))-time*3.8)),12.);
          color = tint * (.65 + .35*n.z);
          if(tint.g>.35) color += vec3(.2,.9,.85) * pulse;
        #else
          if(radius < lens.z) discard;
          vec3 light = normalize(vec3(-.37,.83,.44));
          float diffuse = max(0.,dot(n,light));
          float specular = pow(max(0.,dot(n,normalize(light+vec3(0,0,1)))),19.);
          color = tint*(.61+diffuse*.76)*occlusion + vec3(.05)*specular;
          color += .016*line*(.4+diffuse) + .014*pow(1.-n.z,3.);
          if(tint.g>.75) color=tint;
          if(tint.g>tint.r*1.38 && tint.g>.16) color += lightLevel*vec3(.04,.45,.34);
          if(tint.g>tint.r*1.38) color += lightLevel*line*vec3(.0,.09,.06);
          if(lightLevel>.001 && abs(local.x)>6.48 && tint.r<.21) {
            float route = min(abs(local.y+2.3),abs(local.z-1.6));
            float signal = .55+.45*cos(local.z*1.4+local.y-time*3.);
            color += (1.-smoothstep(.035,.11,route))*lightLevel*vec3(.07,.86,.68)*signal;
          }
          if(screenUV.x>=0.){
            vec4 led=texture(visor,screenUV);
            color=mix(color,led.rgb,led.a);
          }
          if(debug){
            color = mix(vec3(.009,.022,.034),vec3(.042,.10,.118),abs(n.z));
            color = mix(color,tint*.4+vec3(.16,.42,.42),line);
            float vertex = 1.-smoothstep(1.1,1.95,length(pixel));
            color = mix(color,vec3(.76,.92,.91),vertex);
            if(pick>.5) color = mix(vec3(1.,.13,.04),vec3(1.,.92,.69),line);
          }
        #endif
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
      }
    `,
  })
}

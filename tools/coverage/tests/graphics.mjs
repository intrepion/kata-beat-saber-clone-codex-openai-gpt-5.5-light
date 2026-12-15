class XYZ {
 constructor(x=0,y=0,z=0){this.set(x,y,z)}
 set(x,y,z){Object.assign(this,{x,y,z});return this}
 multiplyScalar(s){return this.set(this.x*s,this.y*s,this.z*s)}
}
export class Vector3 extends XYZ{}
export class Vector2 extends XYZ{
 distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y)}
}
class Obj {
 position=new Vector3();rotation=new Vector3();scale=new Vector3(1,1,1);userData={};children=[];
 add(x){this.children.push(x)} remove(x){this.children=this.children.filter(c=>c!==x)}
}
export class Scene extends Obj {}
export class Mesh extends Obj{constructor(geometry,material){super();Object.assign(this,{geometry,material})}}
export class AmbientLight extends Obj{}
export class PointLight extends Obj{}
export class GridHelper extends Obj{}
export class PerspectiveCamera extends Obj{lookAt(){} updateProjectionMatrix(){}}
export class WebGLRenderer{
 domElement={};calls=0;
 setPixelRatio(v){this.pixelRatio=v}
 setSize(w,h){this.size=[w,h]}
 constructor(){globalThis.fixtureRenderer=this}
 render(scene,camera){this.calls++;this.scene=scene;this.camera=camera}
 dispose(){this.disposed=true}
}
export class Raycaster{
 setFromCamera(v){this.point=v}
 ray={intersectPlane:(_,v)=>globalThis.fixtureRayMiss ? null : v.set(this.point.x*3,this.point.y*3,0)}
}
export class Plane{}
export class Clock{start(){}}
export class Color{}
export class RingGeometry{}
export class BoxGeometry{}
export class TorusGeometry{}
export class MeshBasicMaterial{constructor(o){Object.assign(this,o)}}
export class MeshStandardMaterial extends MeshBasicMaterial{}
export const MathUtils={clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),lerp:(a,b,t)=>a+(b-a)*t};

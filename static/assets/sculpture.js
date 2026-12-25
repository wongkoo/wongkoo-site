// Three closed curves, swept with a twisting elliptical brush. Positions and
// normals are static. Only the viewing angles and the light move per frame.
const {sin,cos,PI,hypot}=Math, TAU=PI*2;
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const unit=a=>a.map(x=>x/hypot(...a));
const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i];
function surface(t,v,shape) {
  function curve(u){
    if(shape===0) return [sin(u)+2*sin(2*u),cos(u)-2*cos(2*u),-1.16*sin(3*u)];
    if(shape===1) return [2.18*cos(u),2.18*sin(u),0.58*sin(3*u)];
    return [2.62*cos(u),1.77*sin(2*u),1.1*sin(u)];
  }
  const c=curve(t);
  const tangent=unit(sub(curve(t+.0001),curve(t-.0001)));
  const left=unit(cross(tangent,[0,0,1]));
  const up=cross(left,tangent);
  const twist=shape===0?2*t+.14+sin(3*t)*.42:shape===1?1.5*t:2*t;
  const w=shape===0?.92:shape===1?.89:.91;
  const h=shape===0?.67:shape===1?.29:.60;
  const offset=shape===1?v+t*.5:v;
  const a=cos(offset)*w, b=sin(offset)*h;
  const dx=a*cos(twist)-b*sin(twist),dy=a*sin(twist)+b*cos(twist);
  return c.map((x,i)=>x+left[i]*dx+up[i]*dy);
}
function buildMesh(shape){
  const m=260,n=72, values=[],indices=[],sample=[];
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
    const u=i/m*TAU,v=j/n*TAU;
    const p=surface(u,v,shape);
    if(i%3===0 && j%6===0)sample.push(...p);
    const du=sub(surface(u+.001,v,shape),surface(u-.001,v,shape));
    const dv=sub(surface(u,v+.001,shape),surface(u,v-.001,shape));
    values.push(...p,...unit(cross(dv,du)),i/m,j/n);
    if(i<m&&j<n){
      const a=i*(n+1)+j,b=a+n+1;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
  }
  return {sample:new Float32Array(sample),vertices:new Float32Array(values),indices:new Uint16Array(indices)};
}
const vertex=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
uniform vec3 rot;
uniform vec3 scale;
out vec3 N;
out vec3 P;
out vec2 tex;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 view(vec3 p){
  p.yz=turn(rot.x)*p.yz;
  p.xz=turn(rot.y)*p.xz;
  p.xy=turn(rot.z)*p.xy;
  return p;
}
void main(){
  P=view(position);
  N=view(normal);
  tex=uv;
  gl_Position=vec4((P.xy+scale.xy)*vec2(0.82,1.)*scale.z,-P.z*.19,1.);
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 N;
in vec3 P;
in vec2 tex;
out vec4 color;
uniform float time;
uniform int shape;
float sat(float a){return clamp(a,0.,1.);}
float shine(vec3 r,vec3 l,float e){return pow(sat(dot(r,normalize(l))),e);}
float stripe(float u,float width){
  float dist=abs(fract(u)-.5);
  float aa=max(fwidth(u)*.65,.005);
  return (1.-smoothstep(width-aa,width+aa,dist))*(1.-smoothstep(.35,1.2,aa));
}
void main(){
  vec3 n=normalize(N);
  vec3 r=reflect(vec3(0,0,-1),n);
  float depth=sat(.54+P.z*.24);
  float rim=pow(1.-abs(n.z),2.);
  float u=tex.y+.24*sin(6.2831853*tex.x)+tex.x;
  float flow=sin(6.2831853*(2.*tex.x+tex.y)+time*.62)*.5+.5;
  float band=pow(sat(.56+.38*r.x+.17*r.z+.22*r.y),4.);
  float sky=smoothstep(-.3,.88,r.y+.35*r.x);
  float pool=shine(r,vec3(.3,-.85,-.1),3.);
  float key=shine(r,vec3(-.8,.7,.42),3.);
  float strip=pow(1.-sat(abs(r.y-.38*r.x+.14*r.z-.35)),13.);
  float highlight=pow(1.-sat(abs(r.y+.48*r.x-.17*r.z+.54)),18.);
  float shine1=shine(r,vec3(-.86,.67,.3),17.);
  float shine2=shine(r,vec3(.7,.42,-.32),19.);
  float hue=smoothstep(-.95,1.6, P.x*.62-P.y*.51+.76*n.x-.56*r.y+.48*sin(time*.45+P.z));
  vec3 cool=vec3(.03,.78,1.);
  vec3 hot=vec3(.51,.32,1.);
  vec3 low=vec3(.012,.086,.6);
  if(shape==1){cool=vec3(1.,.29,.11);hot=vec3(1.,.05,.46);low=vec3(.45,.025,.23);}
  if(shape==2){cool=vec3(.15,1.,.72);hot=vec3(.72,.98,.24);low=vec3(.02,.37,.4);}
  vec3 tone=mix(cool,hot,hue);
  float energy=.38*pool+.68*key+.65*sky+.55*band+.56*rim;
  float striation=stripe(u*118.,.18);
  float fine=stripe(u*236.,.054);
  float hair=stripe(u*27.+.6*sin(tex.x*6.2831853+time*.2),.022);
  float bright=stripe(u*8.-.2*time,.025);
  float glints=.4*strip+.44*highlight+.48*shine1+.56*shine2;
  vec3 base=low*(.25+energy*.54)+tone*(energy*.5+.09);
  base+=tone*(.37*band+.25*flow+.35*rim);
  base+=glints*vec3(.78,.95,1.)+vec3(.63,.72,1.)*pow(rim,3.);
  base*=.62+.38*depth;
  base*=.56+.28*flow+.3*sky;
  base+=tone*(.27*striation+.17*fine+.55*hair+.14*bright)*(.12+energy);
  base+=vec3(.95,1.,1.)*(.21*striation+.44*hair+.38*bright)*(glints+rim*.35+.2*key);
  base+=glints*glints*.53;
  base*=.31+.71*smoothstep(.0,.8,depth);
  float lens=pow(1.-sat(abs(r.x+.45*r.z+.16*sin(P.y*1.8))),8.);
  float glint=pow(1.-sat(abs(r.y+.1-.3*sin(r.x+P.x*.8+time*.18))),95.);
  float edge=pow(1.-sat(abs(r.x+.4*r.z+.82)),90.);
  base*=.88-.56*lens;
  base=pow(max(base,vec3(0.)),vec3(1.35,1.27,1.24));
  base+=vec3(.83,.94,1.)*(glint*.76+.77*edge+.85*pow(rim,4.));
  base+=vec3(.14,.15,.27)*(.6+striation)*rim;
  base+=tone*.16*striation;
  base=base/(1.+.44*base)*1.18;
  color=vec4(base,1.);
}`;
const poses=[
  [-.41,.27,-.77,.255],
  [.66,.32,.31,.295],
  [-.34,.36,.27,.278]
];
// Use the same rotations as the vertex shader. A sparse set of points
// keeps even a manually rotated loop inside the frame with a little air.
function frame(points,rx,ry,rz,zoom){
  const sx=sin(rx),cx=cos(rx),sy=sin(ry),cy=cos(ry),sz=sin(rz),cz=cos(rz);
  let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity;
  for(let i=0;i<points.length;i+=3){
    const y1=cx*points[i+1]-sx*points[i+2],z1=sx*points[i+1]+cx*points[i+2];
    const x1=cy*points[i]-sy*z1;
    const x=cz*x1-sz*y1,y=sz*x1+cz*y1;
    left=Math.min(left,x); right=Math.max(right,x);
    top=Math.max(top,y); bottom=Math.min(bottom,y);
  }
  const scale=Math.min(zoom,1.82/(top-bottom),1.74/(.82*(right-left)));
  return [-(left+right)/2,-(top+bottom)/2,scale];
}
export function createSculpture(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true});
  if(!gl) return null;
  const program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const stage=gl.createShader(type);
    gl.shaderSource(stage,src);gl.compileShader(stage);
    if(!gl.getShaderParameter(stage,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(stage));
    gl.attachShader(program,stage);gl.deleteShader(stage);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const locations=Object.fromEntries(['time','shape','rot','scale'].map(s=>[s,gl.getUniformLocation(program,s)]));
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,i*12);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);
  let previous=-1,count=0;
  const meshes=[];
  return function draw(shape,t,x=0,y=0){
    if(shape!==previous){
      const mesh=meshes[shape] ||= buildMesh(shape);
      gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
      count=mesh.indices.length;
      previous=shape;
    }
    const [a,b,c,zoom]=poses[shape];
    const rx=a+sin(t*.37)*.13+y,ry=b+sin(t*.28)*.27+x,rz=c+sin(t*.22)*.15;
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform3f(locations.rot,rx,ry,rz);
    gl.uniform3fv(locations.scale,frame(meshes[shape].sample,rx,ry,rz,zoom));
    gl.uniform1f(locations.time,t);
    gl.uniform1i(locations.shape,shape);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
  };
}

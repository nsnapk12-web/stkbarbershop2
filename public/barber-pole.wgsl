// Local Y runs from one chrome finial to the other.
struct Studio { aspect: f32, turn: f32, light: f32, pitch: f32 }
@group(0) @binding(0) var<uniform> studio: Studio;

fn rotate(p: vec2f, angle: f32) -> vec2f {
  return vec2f(cos(angle)*p.x - sin(angle)*p.y, sin(angle)*p.x + cos(angle)*p.y);
}
fn local(p: vec3f) -> vec3f {
  let xy = rotate(p.xy, 0.91);
  let yz = rotate(vec2f(xy.y, p.z), -studio.pitch);
  return vec3f(xy.x, yz);
}
fn roundedCylinder(r: f32, y: f32, radius: f32, halfHeight: f32, bevel: f32) -> f32 {
  let d = vec2f(r-radius+bevel, abs(y)-halfHeight+bevel);
  return length(max(d, vec2f(0))) + min(max(d.x,d.y),0.) - bevel;
}
fn shape(p: vec3f) -> f32 {
  let q = local(p); let r = length(q.xz); let y = abs(q.y);
  let sleeve = roundedCylinder(r,q.y,.397,1.04,.012);
  let lip = roundedCylinder(r,y-.968,.437,.042,.019);
  let gasket = roundedCylinder(r,y-.924,.411,.014,.006);
  let cuff = roundedCylinder(r,y-1.095,.463,.097,.029);
  let shoulder = roundedCylinder(r,y-1.21,.435,.034,.021);
  let dome = length(vec2f(r,(y-1.195)*1.58))-.403;
  let crown = roundedCylinder(r,y-1.45,.095,.025,.016);
  return min(min(sleeve,min(lip,gasket)),min(min(cuff,shoulder),min(dome,crown)));
}
fn normal(p: vec3f) -> vec3f {
  let e = vec2f(.001,0.);
  return normalize(vec3f(shape(p+e.xyy)-shape(p-e.xyy),shape(p+e.yxy)-shape(p-e.yxy),shape(p+e.yyx)-shape(p-e.yyx)));
}
// Rectangular emitters at finite distances. Their reflected size and edges change
// across the domes, outer glass, and recessed painted drum.
fn softbox(p: vec3f, d: vec3f, centre: vec3f, axis: vec3f, size: vec2f, edge: f32) -> f32 {
  let forward=normalize(centre);
  let denom=dot(d,forward);
  if(denom<=.001){return 0.;}
  let hit=p+d*(dot(centre-p,forward)/denom)-centre;
  let u=normalize(cross(forward,axis));
  let v=cross(u,forward);
  let delta=abs(vec2f(dot(hit,u),dot(hit,v)))-size;
  return 1.-smoothstep(-edge,edge,max(delta.x,delta.y));
}
fn studioLight(p: vec3f, dir: vec3f, rough: f32) -> vec3f {
  let d=vec3f(rotate(dir.xy,studio.light),dir.z);
  let ceiling=smoothstep(-.5,.85,d.y);
  var result=mix(vec3f(.012,.015,.021),vec3f(.20,.21,.23),ceiling);
  result+=vec3f(.83,.80,.75)*softbox(p,d,vec3f(-2.1,2.5,2.8),vec3f(.72,.68,0.),vec2f(1.55,3.95),1.65+rough);
  result+=vec3f(4.6,4.45,4.15)*softbox(p,d,vec3f(-2.3,2.8,3.2),vec3f(.72,.68,0.),vec2f(.70,3.55),.15+rough);
  result+=vec3f(2.15,2.45,2.9)*softbox(p,d,vec3f(2.8,-1.4,1.2),vec3f(.68,.73,0.),vec2f(.19,3.1),.045+rough);
  result+=vec3f(.43,.58,1.)*softbox(p,d,vec3f(-1.5,-2.2,-1.5),vec3f(0.,1.,0.),vec2f(1.1,2.0),.5+rough);
  return result;
}
fn encode(c: vec3f) -> vec3f {
  let x=max(c,vec3f(0.));
  return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),vec3f(0.),vec3f(1.)),vec3f(1./2.2));
}
fn grain(p:vec2f)->f32{
  return fract(sin(dot(p,vec2f(127.1,311.7)))*43758.5453);
}
fn segment(p:vec2f,a:vec2f,b:vec2f)->f32{
  let axis=b-a;
  return length(p-a-axis*clamp(dot(p-a,axis)/dot(axis,axis),0.,1.));
}
// Small engraved STK maker's mark on the front collar.
fn hallmark(p:vec2f)->f32{
  let s=min(min(segment(p,vec2f(-.145,.048),vec2f(-.218,.048)),segment(p,vec2f(-.218,.048),vec2f(-.218,.004))),
    min(segment(p,vec2f(-.218,.004),vec2f(-.145,-.004)),min(segment(p,vec2f(-.145,-.004),vec2f(-.145,-.048)),segment(p,vec2f(-.145,-.048),vec2f(-.218,-.048)))));
  let t=min(segment(p,vec2f(-.10,.048),vec2f(-.008,.048)),segment(p,vec2f(-.054,.048),vec2f(-.054,-.048)));
  let k=min(segment(p,vec2f(.04,-.048),vec2f(.04,.048)),min(segment(p,vec2f(.04,-.003),vec2f(.118,.048)),segment(p,vec2f(.065,.012),vec2f(.126,-.048))));
  return 1.-smoothstep(.006,.012,min(min(s,t),min(k,length(p-vec2f(.165,-.04)))));
}
@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let plane=(uv-.5)*vec2f(studio.aspect,-1.)*max(2.38,3.45/studio.aspect);
  var p=vec3f(plane,2.15);
  let viewRay=vec3f(0.,0.,-1.);
  let ray=local(viewRay);
  let baseNormal=normalize(vec3f(-.37,0.,.929));
  let start=local(p);
  let floorDistance=(-.464-dot(start,baseNormal))/dot(ray,baseNormal);
  let floorPoint=start+ray*floorDistance;
  let across=dot(floorPoint,vec3f(baseNormal.z,0.,-baseNormal.x));
  let shade=exp(-3.0*pow(across-.12,2.)-5.*pow(max(abs(floorPoint.y+.035)-1.13,0.),2.));
  let contact=exp(-26.*across*across-40.*pow(abs(abs(floorPoint.y)-1.095),2.));
  let floorAlpha=(shade*.48+contact*.30)*(1.-smoothstep(.48,1.0,length((uv-.5)*1.52)));
  let backdrop=vec4f(vec3f(.010)*floorAlpha,floorAlpha);
  for(var i=0;i<80;i++){
    let distance=shape(p);
    if(distance<.00055){break;}
    p.z-=distance*.86;
    if(2.15-p.z>=floorDistance+.002){return backdrop;}
  }
  if(shape(p)>.002){return backdrop;}
  let q=local(p);let y=abs(q.y);let n=normal(p);
  let reflected=reflect(viewRay,n);
  let facing=clamp(n.z,0.,1.);
  let env=studioLight(p,reflected,.23);
  let angle=atan2(q.x,q.z);
  let machining=sin(y*1190.+1.4*sin(angle*2.))*.012;
  var color=env*(.90+machining)*vec3f(1.,.99,.97);
  if(y<.914){
    // Refraction through a thick-walled glass sleeve onto the narrower drum.
    let glassNormal=normalize(vec3f(q.x,0.,q.z));
    let glassRay=refract(ray,glassNormal,1./1.51);
    let origin=q+glassRay*.019;
    let a=dot(ray.xz,ray.xz);
    let b=dot(origin.xz,ray.xz);
    let disc=b*b-a*(dot(origin.xz,origin.xz)-.350*.350);
    let fresnel=.042+.958*pow(1.-facing,5.);
    let rimAngle=clamp(abs(q.x)/.397,0.,1.);
    var interior=mix(vec3f(.013,.024,.027),vec3f(.21,.27,.28),pow(rimAngle,12.));
    if(disc>0.){
      let hit=origin+ray*((-b-sqrt(disc))/a);
      let drumAngle=atan2(hit.x,hit.z);
      let band=fract(hit.y*.91-(drumAngle+studio.turn)*.159155);
      let white=vec3f(.73,.73,.69);
      let cobalt=vec3f(.012,.042,.164);
      var paint=mix(white,cobalt,smoothstep(.427,.433,band));
      paint=mix(paint,white,smoothstep(.948,.956,band));
      let drumNormal=normalize(vec3f(hit.x,0.,hit.z));
      let light=normalize(local(vec3f(-.56,.80,.87)));
      let occlusion=.54+.46*smoothstep(.0,.16,.922-abs(hit.y));
      let texture=.987+.023*grain(floor(hit.xy*1700.));
      let broadSheen=pow(max(dot(drumNormal,normalize(light-ray)),0.),19.);
      interior=(paint*(.065+.92*max(dot(drumNormal,light),0.))+vec3f(.13)*broadSheen)*occlusion*texture;
    }
    color=interior*(1.-fresnel)*vec3f(.975,.991,.986)+studioLight(p,reflected,.018)*fresnel;
  }else if(y<.939){
    color=vec3f(.012,.014,.016)+env*.035;
  }else if(y<1.195){
    let groove=1.-smoothstep(.0008,.0045,min(abs(y-1.038),abs(y-1.164)));
    color*=1.-.6*groove;
    // Recessed slotted retaining screws, machined into each nickel collar.
    let fastener=vec2f((angle-.77)*.463,y-1.092);
    let radius=length(fastener);
    if(radius<.030){
      let bead=1.-smoothstep(.001,.004,abs(radius-.024));
      let headNormal=normalize(n+vec3f(fastener.x*5.,fastener.y*5.,0.));
      let screw=studioLight(p,reflect(viewRay,headNormal),.34)*.65;
      let cut=rotate(fastener,.60);
      let slot=(1.-smoothstep(.001,.003,abs(cut.y)))*(1.-smoothstep(.013,.016,abs(cut.x)));
      color=mix(color,screw,1.-smoothstep(.022,.030,radius))*(1.-.78*bead)*(1.-.89*slot);
    }
    if(q.y>1. && q.z>0.){
      color=mix(color,color*.28+vec3f(.012),hallmark(vec2f(angle*.62,(q.y-1.096)*1.35)));
    }
  }
  return vec4f(encode(color),1.);
}

// East end of Palm Walk. Use the surveyed map outlines for both the walls and
// collision. Heights and facade details are estimates from ground-level views.
import * as THREE from 'three';
import { kit } from './kit.js';
import { hipRoof } from './academicQuad.js';
import { inside } from '../geom.js';

const white = '#f5f1e8', sand = '#d4bca1', frame = '#323c44', glass = '#486271';

// Local u follows each clockwise (on screen) edge, v is distance out from it.
// Flat panes keep the large number of residence windows cheap.
function facade(k, ring, floors, pitch, historic = false) {
  for (let i = 0; i < ring.length; i++) {
    const [x,z] = ring[i], [X,Z] = ring[(i+1) % ring.length];
    const len = Math.hypot(X-x,Z-z), a = Math.atan2(Z-z,X-x);
    const dx = (X-x)/len, dz = (Z-z)/len;
    const panel = (u,v,y,w,h,c) => k.add(new THREE.PlaneGeometry(w,h)
      .rotateY(Math.PI-a).translate(x+dx*u+dz*v,y,z+dz*u-dx*v),c);
    const band = (u,v,w,d,y,h,c) => k.box(x+dx*u+dz*v,z+dz*u-dx*v,w,d,y,y+h,c,a);
    if (len < 3.4) continue;
    const bays = Math.max(1, Math.floor(len / 3.25)), step = len/bays;
    if (!historic) {
      band(len/2,0,len,0.44,15.7,0.26,white);
      band(len/2,0,len,0.32,3.77,0.21,white);
      if (len > 9) panel(len/2,0.02,1.55,len-0.1,4.3,'#b29b84');
    }
    for (let j = 0; j < bays; j++) {
      const u = (j+0.5)*step;
      if (!historic && j%3 === 1) panel(u,0.04,9.82,step-0.18,11.56,sand);
      for (let f=0; f<floors; f++) {
        const y = 2.08 + f*pitch, w = historic ? 1.62 : 1.85;
        panel(u,0.08,y,w+0.18,1.83,frame);
        panel(u,0.105,y,w,1.65,(i+j+f)%5 ? glass : '#748792');
        panel(u,0.13,y,0.065,1.68,frame);
        if (!historic && f > 0) panel(u,0.145,y-0.48,w,0.065,frame);
      }
    }
  }
}

export function palmHall({ building:b, material }) {
  const k = kit(), ring = b.rings[0];
  k.prism(ring,-4,15.7,white);
  k.prism(ring,15.7,15.95,'#e6e6e1');
  facade(k,ring,4,3.83);
  // Parapets, roof services and screened plant, kept out of the courtyard.
  const [x0,z0,x1,z1] = b.box;
  for (let x=x0+6; x<x1; x+=11) for (let z=z0+7; z<z1; z+=12) {
    if (![[3,2],[-3,2],[3,-2],[-3,-2]].every(([i,j])=>inside(b.rings,x+i,z+j))) continue;
    k.box(x,z,4.4,2.7,15.95,16.7,'#bfc5c5');
    for (const s of [-1,1]) k.add(new THREE.CylinderGeometry(0.76,0.76,0.12,10).translate(x+s,16.75,z),'#788486');
  }
  // Glazed lobby facing the open end of each court.
  const north = b.id === 'w420829713', z = north ? -644 : -536.9, side = north ? 1 : -1;
  k.box(1784,z+side*0.2,9,0.24,-0.7,3.42,glass);
  for (let i=-4; i<=4; i++) k.box(1784+i,z+side*0.36,0.07,0.09,-0.7,3.45,frame);
  k.box(1784,z+side*1.3,10,2.7,3.47,3.72,white);
  return k.mesh(material,b.base);
}

export function doheny({ building:b, material }) {
  const k = kit(), { box, add } = k, ring = b.rings[0];
  const tile = '#b85e43', ridge = '#944432', mid = -589.35;
  k.prism(ring,-1.5,10.8,'#f2e7d7');
  facade(k,ring,3,3.55,true);
  hipRoof(add,1803.4,-608,1816.8,-570.8,10.97,2.75,tile,ridge);
  hipRoof(add,1810,-595.9,1839.1,-582.7,10.93,2.65,tile,ridge);
  // West elevation: colonnade, two recessed balcony doors and round window.
  for (const side of [-1,1]) {
    const z = mid+side*11;
    box(1802.6,z,2.6,14.8,3.2,3.43,white);
    for (let i=-2; i<=2; i++) box(1801.48,z+i*3.55,0.28,0.28,-0.6,3.2,white);
  }
  box(1803.35,mid,7.6,7.18,-1,13.72,white);
  for (const y of [0,3.78,7.38]) {
    box(1799.49,mid,0.18,2.34,y-0.1,y+2.72,frame);
    for (const s of [-1,1]) box(1799.37,mid+s*0.55,0.08,1.02,y+0.08,y+2.6,glass);
    if (!y) continue;
    box(1799.2,mid,0.66,2.65,y-0.16,y,white);
    box(1798.92,mid,0.08,2.6,y+0.88,y+0.96,frame);
    for (let i=-6; i<=6; i++) box(1798.92,mid+i*0.21,0.04,0.04,y,y+0.9,frame);
  }
  for (const [r,x,c] of [[0.68,1799.5,sand],[0.53,1799.43,frame]])
    add(new THREE.CylinderGeometry(r,r,0.12,20).rotateZ(Math.PI/2).translate(x,12,mid),c);
  // Three open arches on each face of the rooftop loggia.
  box(1803.35,mid,7.85,7.5,13.65,13.91,white);
  for (let side=0; side<4; side++) {
    const a=side*Math.PI/2, dx=Math.sin(a), dz=Math.cos(a);
    for (let i=-1; i<=1; i++) {
      const x=1803.35+dx*3.17+dz*i*2.2, z=mid+dz*3.17-dx*i*2.2;
      const arch=[[-1.1,0],[-1.1,3.2],[1.1,3.2],[1.1,0],[0.91,0]];
      for (let j=0; j<=10; j++) arch.push([0.91*Math.cos(j*Math.PI/10),1.95+0.91*Math.sin(j*Math.PI/10)]);
      arch.push([-0.91,0]);
      k.plate(arch,0.27,x,13.9,z,a,white);
      box(x,z,1.83,0.065,14.78,14.86,frame,-a);
      for (let t=-3;t<=3;t++) box(x+dz*t*0.24,z-dx*t*0.24,0.036,0.036,13.91,14.78,frame);
    }
  }
  hipRoof(add,1800,mid-3.35,1806.7,mid+3.35,17.24,1.68,tile,ridge,0.38);
  const mesh = k.mesh(material,b.base);
  const canvas = document.createElement('canvas');
  canvas.width = 768; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#393330'; ctx.font = 'bold 47px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('D O H E N Y   H A L L',384,49);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const letters = new THREE.Mesh(new THREE.PlaneGeometry(4.6,0.38),
    new THREE.MeshBasicMaterial({ map, transparent:true, depthWrite:false }));
  letters.rotation.y = -Math.PI/2;
  letters.position.set(1799.5,3.08,mid);
  mesh.add(letters);
  return mesh;
}

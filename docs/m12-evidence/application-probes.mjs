import {getProfile} from '../../math/index.mjs';
import {getOrbitDisplay} from '../../app/orbit-display.mjs';
import {getPerturbationModel} from '../../tools/inertial-frame/perturbations/perturbations-math.js';
import {getGroundTrackModel} from '../../tools/inertial-frame/ground-track/ground-track-math.js';
import {getManeuverModel,getManeuverGeometryModel} from '../../tools/inertial-frame/orbital-maneuvers/orbital-maneuvers-math.js';
import {getSunSyncModel} from '../../tools/inertial-frame/sun-synchronous/sun-synchronous-math.js';
import {getBurnsModel} from '../../tools/relative-frame/burn-sandbox/burn-sandbox-math.js';
import assert from 'node:assert/strict';
const d=Math.PI/180, norm=x=>Math.hypot(...x), dist=(a,b)=>norm(a.map((x,j)=>x-b[j]));
const rotZ=(v,a)=>[Math.cos(a)*v[0]-Math.sin(a)*v[1],Math.sin(a)*v[0]+Math.cos(a)*v[1],v[2]];
const rotX=(v,a)=>[v[0],Math.cos(a)*v[1]-Math.sin(a)*v[2],Math.sin(a)*v[1]+Math.cos(a)*v[2]];
let seed=42;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(const name of ['otc','wgs84']){
 const C=getProfile(name), o=getOrbitDisplay(C), p=getPerturbationModel(C), g=getGroundTrackModel(C), m=getManeuverModel(C), geo=getManeuverGeometryModel(C), s=getSunSyncModel(C), b=getBurnsModel(C);
 let maxR=0,maxV=0,maxSingularR=0,maxSingularV=0;
 for(let k=0;k<300;k++){
  const e=k<100?rng()*.8:k<200?1:1.1+rng(), el={p:7000+1000*rng(),e,i:5+170*rng(),raan:360*rng(),argp:360*rng(),nu:100*rng()-50};
  el.a=e===1?Infinity:el.p/(1-e*e);const u=el.nu*d, rr=el.p/(1+e*Math.cos(u)), vv=Math.sqrt(C.mu/el.p);
  const rotate=x=>rotZ(rotX(rotZ(x,el.argp*d),el.i*d),el.raan*d);
  const q=o.rvFromElements(el), r=rotate([rr*Math.cos(u),rr*Math.sin(u),0]), v=rotate([-vv*Math.sin(u),vv*(e+Math.cos(u)),0]);
  maxR=Math.max(maxR,dist(q.r,r));maxV=Math.max(maxV,dist(q.v,v));
 }
 for(const [e,i] of [[0,0],[0,180],[.2,0],[.2,180],[0,47]]){
  const q=o.rvFromElements({a:9000,e,i,raan:26,argp:67,nu:117});const el=o.elementsFromRv(q.r,q.v,{raan:173,argp:217});const q2=o.rvFromElements(el);
  maxSingularR=Math.max(maxSingularR,dist(q.r,q2.r));maxSingularV=Math.max(maxSingularV,dist(q.v,q2.v));
 }
 assert(maxR<1e-8 && maxV<1e-10 && maxSingularR<1e-6 && maxSingularV<1e-8);
 const n=Math.sqrt(C.mu/7000**3), P=2*Math.PI/n;
 const signed=g.shortestTimeBetween({a:7000,e:0},350,10);assert(Math.abs(signed-P/18)<1e-9);
 const node=m.solveInclinationChange(7000-C.re,20,40,45,270);assert(Math.abs(node.time_to_burn_s-P/4)<1e-9);
 const polar=m.solvePolarRaanChange(7000-C.re,0,30,30);assert(Math.abs(polar.time_to_burn_min*60-P/6)<1e-9);
 const transfer=geo.transferEllipse(14000,7000);assert(Math.abs(transfer.radiusAt(0)-14000)<1e-8 && Math.abs(transfer.radiusAt(180)-7000)<1e-8);
 const comb=m.solveCombinedOptions(7000,14000,20,40,'separate');assert(Math.abs(comb.dv_separate_total-(comb.dv1+2*comb.v_initial*Math.sin(10*d)+Math.abs(comb.v_final-comb.v_initial)))<1e-10);
 const stop=b.timeToCoastStop({M0:0,dM0:0},'pc',n);assert(Math.abs(stop-P/2)<1e-9);
 const interp=p.sampleHistory({samples:[{t:0,a:7000,e:.1},{t:2,a:6990,e:.08}]},.5);assert(interp.a===6997.5&&Math.abs(interp.e-.095)<1e-12);
 const stable=C.LON22+90;const marker=p.nearestStable(stable).lon;const markerAccel=p.longitudeAccel(marker);const trueAccel=p.longitudeAccel(stable);
 assert(Math.abs(trueAccel)<1e-26);
 console.log(JSON.stringify({profile:name,independentConicCases:300,exactSingularCases:5,maxR_km:maxR,maxV_km_s:maxV,maxSingularR_km:maxSingularR,maxSingularV_km_s:maxSingularV,period_s:P,cacheStep_s:P/192,signedTime_s:signed,nodeTime_s:node.time_to_burn_s,poleTime_s:polar.time_to_burn_min*60,transferSignedE:transfer.eSigned,combinedSeparate_km_s:comb.dv_separate_total,planeCrossing_s:stop,interpolated:interp,sunRate_deg_day:s.sunRightAscension(1),activeStable_deg:stable,marker_deg:marker,markerError_deg:marker-stable,markerAcceleration_rad_s2:markerAccel,trueAcceleration_rad_s2:trueAccel}));
}

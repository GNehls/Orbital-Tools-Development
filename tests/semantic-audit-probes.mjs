// Diagnostic reproducer, not a passing acceptance test. The assertions confirm the existence
// of the known discrepancies on the audited snapshot, not their desirability.
import assert from 'node:assert/strict';
import {Settings} from '../app/settings.mjs';
import {getTrajectory} from '../app/trajectory.mjs';
import {getProfile} from '../math/index.mjs';
import {getManeuverModel} from '../tools/inertial-frame/orbital-maneuvers/orbital-maneuvers-math.js';
import {curvilinearFromRect,rectFromCurvilinear} from '../math/relative-motion/exact.mjs';
import {getCwDisplay} from '../app/cw-display.mjs';
for(const profile of ['otc','wgs84']){
  Settings.set({constants:profile,propagator:'cowell',solver:'PD78',forces:{j2:true},startMs:Date.parse('2026-01-01T00:00:00Z')});
  const C=getProfile(profile), P=getTrajectory(C), h=getManeuverModel(C).solveHohmann(7000,14000);
  const s=P.satellite([7000,0,0],[0,h.v_tx1,0],0), q=P.stateAt(s,h.tof_s), ideal=[-14000,0,0];
  const jump=Math.hypot(...q.r.map((x,i)=>x-ideal[i]));
  assert(!q.stopped); assert(jump>80&&jump<95);
  console.log(JSON.stringify({finding:'SEM-01',profile,transferTime_s:h.tof_s,perturbedArrival_km:q.r,idealArrival_km:ideal,discontinuity_km:jump}));
  for(const state of [[0,100,50,0,0,0],[0,-10,0,0,0,0]]){
    const dv=[0,.01,0],rt=7000,rtDot=0;
    const rect=rectFromCurvilinear(state,rt,rtDot);
    const correct=curvilinearFromRect(getCwDisplay(C).applyBurn(rect,dv),rt,rtDot);
    const recorded=getCwDisplay(C).applyBurn(state,dv);
    const error=recorded.slice(3).map((x,i)=>(x-correct[3+i])*1000);
    assert(Math.hypot(...error)>1e-3);
    console.log(JSON.stringify({finding:'SEM-02',profile,curvilinearBefore:state,rectilinearBefore:rect,physicalImpulse_km_s:dv,correctCurvilinearAfter:correct,recordedCurvilinearAfter:recorded,error_m_s:error}));
  }
}

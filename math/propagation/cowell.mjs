// Explicit, portable Cowell propagation; fixed nominal RK4 or adaptive PD78.
import {vector3,finite,norm,cross,scale} from '../foundations/vectors.mjs';
import {validateMu} from '../foundations/constants/profiles.mjs';
import {epochMilliseconds} from '../time/time.mjs';
import {createAcceleration} from './forces.mjs';
import {rkStep,errorRatio,stepFactor} from './integrators.mjs';
export function cowellDerivative(acceleration,epoch){
    const ms=epochMilliseconds(epoch);
    // @eq INT-007 — Equation (66)
    return (t,y)=>{const v=[y[3],y[4],y[5]],a=acceleration([y[0],y[1],y[2]],v,ms+t*1000);return [v[0],v[1],v[2],a[0],a[1],a[2]];};
}
export function dynamicalTime(r,v,mu){
    validateMu(mu);const R=norm(r);if(!(R>0))throw new RangeError('Point-mass collision');
    // @eq INT-008 — Equation (83)
    return Math.min(R/Math.sqrt(mu/R),R/(norm(v)||Number.MIN_VALUE));
}
export function periapsisTime(r,v,mu){
    validateMu(mu);const R=norm(r),u=scale(v,1/Math.sqrt(mu/R)),w=scale(r,1/R),h=norm(cross(w,u)),e=norm(cross(u,cross(w,u)).map((x,i)=>x-w[i]));
    // @eq INT-009 — Equation (84)
    const p=R*h*h,rp=p/(1+e);
    return rp>0?rp/Math.sqrt(mu*(1+e)/rp):dynamicalTime(r,v,mu);
}
/** Bind immutable physical and numerical options once for a sequence of independent arcs. */
export function createCowellStepper(options={}){
    const {mu,solver='PD78',rtol=1e-12,atolPosition=1e-12,atolVelocity=1e-12,stepsPerOrbit=1000,maxStep=Infinity,maxSteps=1000000,minRadius=0}=options;
    validateMu(mu);if(!['PD78','RK4'].includes(solver))throw new RangeError('Only RK4 and PD78 supported');
    if(![rtol,atolPosition,atolVelocity,stepsPerOrbit].every(x=>Number.isFinite(x)&&x>0)||!Number.isSafeInteger(maxSteps)||maxSteps<1||!(typeof maxStep==='number'&&maxStep>0)||!Number.isFinite(minRadius)||minRadius<0||stepsPerOrbit<10)throw new RangeError('Invalid integration options');
    const accel=createAcceleration(options);
    return function integrate(r,v,dt,epoch,onStep){
    vector3(r);vector3(v);finite(dt);
    const deriv=cowellDerivative(accel,epoch),guard=y=>{if(minRadius===0?(y[0]===0&&y[1]===0&&y[2]===0):!(Math.hypot(y[0],y[1],y[2])>minRadius))throw new RangeError('Minimum radius reached');};
    const f=(t,y)=>{guard(y);return deriv(t,y);};let y=[...r,...v],t=0,steps=0,rejected=0,evals=0;guard(y);
    if(dt===0)return {r:r.slice(),v:v.slice(),t,steps,rejected,evals,solver};
    const direction=Math.sign(dt),span=Math.abs(dt),atol=[atolPosition,atolPosition,atolPosition,atolVelocity,atolVelocity,atolVelocity];
    // @eq INT-010 — Equation (85)
    const local=(y)=>2*Math.PI/stepsPerOrbit*dynamicalTime(y.slice(0,3),y.slice(3),mu);
    let count=0,fixed=0;
    if(solver==='RK4'){
        const nominal=Math.min(maxStep,2*Math.PI/stepsPerOrbit*periapsisTime(r,v,mu),local(y));
        count=Math.ceil(span/nominal);fixed=span/count;
        if(!Number.isSafeInteger(count)||count<1||count>maxSteps)throw new RangeError('Step budget exceeded');
    }
    let h=solver==='RK4'?fixed:Math.min(maxStep,span,dynamicalTime(r,v,mu)/10);
    while(direction*(dt-t)>0){
        if(steps+rejected>=maxSteps)throw new RangeError('Step budget exceeded');
        // @eq INT-011 — Equation (86)
        if(solver==='RK4'&&Math.min(h,Math.abs(dt-t))>local(y)*(1+1e-10))throw new RangeError('Fixed RK4 step no longer resolves local motion; reduce maxStep');
        const remaining=Math.abs(dt-t);
        const size=solver==='RK4'?Math.abs((steps+1===count?dt:dt*(steps+1)/count)-t):Math.min(h,remaining,maxStep,dynamicalTime(y.slice(0,3),y.slice(3),mu)/4),step=direction*size;
        if(!(size>0)||t+step===t)throw new RangeError('Step underflow');
        const res=rkStep(solver,f,t,y,step);evals+=res.evals;
        const e=res.error?errorRatio(y,res.y,res.error,rtol,atol):0;
        if(!Number.isFinite(e))throw new RangeError('Nonfinite error estimate');
        if(e<=1){guard(res.y);y=res.y;t=solver==='RK4'?(steps+1===count?dt:dt*(steps+1)/count):(size===remaining?dt:t+step);steps++;}else rejected++;
        if(onStep)onStep({t,step,errorRatio:e,accepted:e<=1,stages:res.stages.map(k=>k.slice()),trial:res.y.slice()});
        if(solver==='PD78')h=size*stepFactor(e);
    }
    return {r:y.slice(0,3),v:y.slice(3),t,steps,rejected,evals,solver};
    };
}
export function propagateCowell(r,v,dt,options={}){
    return createCowellStepper(options)(r,v,dt,options.epoch,options.onStep);
}

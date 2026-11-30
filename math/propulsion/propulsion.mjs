// Mass in kg, specific impulse in seconds, g0 in m/s², delta-v in km/s.
import {finite} from '../foundations/vectors.mjs';
function positive(x,name){finite(x,name);if(!(x>0))throw new RangeError(`${name} must be positive`);return x;}
export function rocketDeltaV(m0,mf,isp,g0){
    positive(m0,'initial mass');positive(mf,'final mass');positive(isp,'specific impulse');positive(g0,'reference gravity');
    if(mf>m0)throw new RangeError('Final mass exceeds initial mass');
    // @eq PRP-001 — Equation (157)
    return finite(isp*g0/1000*((mf>m0/2?Math.log1p((m0-mf)/mf):Math.log(m0)-Math.log(mf))));
}
export function impulsePropellant(m0,dv,isp,g0,dryMass){
    positive(m0,'initial mass');positive(isp,'specific impulse');positive(g0,'reference gravity');positive(dryMass,'dry mass');finite(dv);
    if(dv<0||dryMass>m0)throw new RangeError('Invalid impulse or mass budget');
    // @eq PRP-002 — Equation (158)
    const q=finite(1000*dv/(isp*g0)),used=finite(-m0*Math.expm1(-q)),mf=m0*Math.exp(-q);
    const feasible=dv<=rocketDeltaV(m0,dryMass,isp,g0);
    return {feasible,used,finalMass:mf,remainingPropellant:mf-dryMass};
}
export function constantThrustEstimate(m0,mf,isp,g0,thrust){
    rocketDeltaV(m0,mf,isp,g0);positive(thrust,'thrust');
    // @eq PRP-003 — Equation (159)
    const flow=finite(thrust/(isp*g0));
    return {massFlow:flow,duration:finite((m0-mf)/flow),initialAcceleration:finite(thrust/m0/1000),finalAcceleration:finite(thrust/mf/1000)};
}

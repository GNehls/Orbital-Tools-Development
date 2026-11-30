// Explicit mu, radians, p-based conic reconstruction (including parabola).
import {finite,norm,dot,cross,scale,subtract,unit,matVec,wrapPositive,TWO_PI} from '../foundations/vectors.mjs';
import {validateMu} from '../foundations/constants/profiles.mjs';
import {pqwToEciMatrix} from '../frames/frames.mjs';
/** Osculating invariants. Radial states are physically valid, but have no orbit plane. */
export function orbitalInvariants(r,v,mu) {
    validateMu(mu); const R=norm(r),V=norm(v);
    if(!(R>0)) throw new RangeError('Collision singularity: zero radius');
    // @eq COE-001 — Equation (38)
    const h=cross(r,v), H=norm(h);
    // @eq COE-002 — Equation (39)
    const kinetic=dot(v,v)/2,potential=mu/R,energy=finite(kinetic-potential);
    // @eq COE-003 — Equation (40)
    const eVec=subtract(scale(cross(v,h),1/mu),unit(r)),e=norm(eVec);
    // @eq COE-004 — Equation (41)
    const p=finite(H*(H/mu));
    // @eq COE-005 — Equation (42)
    const energyScale=Math.max(kinetic,potential), relativeEnergy=energy/energyScale;
    const radial=V===0||H===0;
    const planeUnresolved=radial||norm(cross(unit(r),unit(v)))<=32*Number.EPSILON;
    const energyKind=Math.abs(relativeEnergy)<=32*Number.EPSILON?'parabolic':energy<0?'elliptical':'hyperbolic';
    const a=energyKind==='parabolic'?null:finite(-mu/(2*energy));
    return {R,V,h,H,eVec,e,p,energy,a,relativeEnergy,radial,planeUnresolved,energyKind};
}
/** Oriented angle between directions, using normalized operands. */
export function angleAbout(a,b,axis) {
    const u=unit(a),v=unit(b),w=unit(axis);
    // @eq COE-006 — Equation (43)
    return wrapPositive(Math.atan2(dot(cross(u,v),w),dot(u,v)),TWO_PI);
}
/** Canonical stand-ins for undefined angles; undefined classical values are null in angles.
 * Circular/equatorial tolerances are caller-visible numerical conventions. */
export function elementsFromState(r,v,mu,{circularTol=1e-10,equatorialTol=1e-10}={}) {
    for(const t of [circularTol,equatorialTol]) if(!Number.isFinite(t)||t<0||t>=1e-2) throw new RangeError('Invalid angular singularity tolerance');
    const inv=orbitalInvariants(r,v,mu);
    if(inv.planeUnresolved) return {...inv,kind:inv.radial?'radial':'near-radial',i:null,raan:null,argp:null,nu:null,angles:{i:null,raan:null,argp:null,nu:null},canonical:null};
    // @eq COE-007 — Equation (44)
    const n=[-inv.h[1],inv.h[0],0], N=norm(n),i=Math.atan2(N,inv.h[2]);
    const circular=inv.energyKind==='elliptical'&&inv.e<=circularTol,equatorial=N/inv.H<=equatorialTol;
    const x=[1,0,0],z=[0,0,1];
    // @eq COE-008 — Equation (45)
    const raan=equatorial?0:angleAbout(x,n,z);
    const argp=circular?0:angleAbout(equatorial?x:n,inv.eVec,inv.h);
    const nu=angleAbout(circular?(equatorial?x:n):inv.eVec,r,inv.h);
    const angles={i,raan:equatorial?null:raan,argp:circular||equatorial?null:argp,nu:circular?null:nu};
    return {...inv,kind:circular?'circular':inv.energyKind,i,raan:angles.raan,argp:angles.argp,nu:angles.nu,angles,circular,equatorial,canonical:{p:inv.p,e:circular?0:inv.e,i:equatorial?(inv.h[2]<0?Math.PI:0):i,raan,argp,nu},alternateAngle:circular?(equatorial?'oriented true longitude':'argument of latitude'):equatorial?'oriented longitude of periapsis':null};
}
/** p>0, e>=0, physical branch 1+e cos(nu)>0. Open conic angles may be signed or wrapped. */
export function stateFromElements({p,e,i,raan,argp,nu},mu) {
    validateMu(mu); for(const x of [p,e,i,raan,argp,nu]) finite(x);
    if(!(p>0)||e<0||i<0||i>Math.PI) throw new RangeError('Require p>0, e>=0, inclination in [0,pi]');
    const c=Math.cos(nu),s=Math.sin(nu),den=1+e*c;
    if(!(den>0)) throw new RangeError('True anomaly outside physical conic branch');
    // @eq COE-009 — Equation (46)
    const R=finite(p/den), rp=scale([c,s,0],R);
    // @eq COE-010 — Equation (47)
    const vp=scale([-s,e+c,0],Math.sqrt(mu/p));
    // @eq COE-011 — Equation (48)
    const Q=pqwToEciMatrix(raan,i,argp);
    return {r:matVec(Q,rp),v:matVec(Q,vp)};
}

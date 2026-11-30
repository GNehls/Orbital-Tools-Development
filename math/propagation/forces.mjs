// Educational Earth models; accelerations km/s². Explicit epoch and profile.
import {vector3,finite,norm,unit,dot,scale,add,subtract,cross,matVec,transpose,radians} from '../foundations/vectors.mjs';
import {constants,validateMu} from '../foundations/constants/profiles.mjs';
import {earthFrame} from '../frames/frames.mjs';
import {epochMilliseconds} from '../time/time.mjs';
const {GRAVITY_FIELD:G,THIRD_BODY:B,ATMOSPHERE:D,RADIATION:R,TIME:T}=constants;
function positive(x){if(!(finite(x)>0))throw new RangeError('Expected positive parameter');return x;}
export function centralAcceleration(r,mu){
    const radius=positive(norm(r));validateMu(mu);
    // @eq FOR-001 — Equation (71)
    return scale(unit(r),-mu/radius/radius);
}
// P_l and derivative, explicit degrees 2–4.
export function zonalAcceleration(r,mu,re,J,degree){
    validateMu(mu);positive(re);finite(J);const R=positive(norm(r)),u=unit(r),s=u[2];
    // @eq FOR-002 — Equation (72)
    const pair={2:[(3*s*s-1)/2,3*s],3:[(5*s**3-3*s)/2,(15*s*s-3)/2],4:[(35*s**4-30*s*s+3)/8,(140*s**3-60*s)/8]}[degree];
    if(!pair)throw new RangeError('Unsupported zonal degree');const [P,dP]=pair;
    // @eq FOR-003 — Equation (73)
    return scale(add(scale(u,(degree+1)*P+s*dP),[0,0,-dP]),mu/R/R*J*(re/R)**degree);
}
export function sectoralAcceleration(r,epoch,mu,re,C22,S22,dut1=0){
    validateMu(mu);positive(re);finite(C22);finite(S22);const {Q}=earthFrame(epoch,dut1),p=matVec(Q,r),R=positive(norm(p)),u=unit(p),[x,y]=u;
    // @eq FOR-004 — Equation (74)
    const F=C22*(x*x-y*y)+2*S22*x*y;
    const a=scale(subtract([2*(C22*x+S22*y),2*(S22*x-C22*y),0],scale(u,5*F)),3*mu/R/R*(re/R)**2);
    return matVec(transpose(Q),a);
}
export function atmosphericDensity(h,solar='mean'){
    finite(h);if(h<0)throw new RangeError('Atmosphere model below reference surface');if(!Object.hasOwn(D.SOLAR,solar))throw new RangeError('Unknown solar activity');
    let row=D.DENSITY[0];for(const next of D.DENSITY){if(next[0]>h)break;row=next;}
    // @eq FOR-005 — Equation (75)
    return finite(D.SOLAR[solar]*row[1]*Math.exp(-(h-row[0])/row[2]));
}
export function dragAcceleration(r,v,re,omega,sc){
    positive(re);finite(omega);positive(sc.areaToMass);if(finite(sc.cd)<0)throw new RangeError('Negative drag coefficient');
    // @eq FOR-006 — Equation (76)
    const rel=subtract(v,cross([0,0,omega],r)),rho=atmosphericDensity(norm(r)-re,sc.solar);
    return scale(rel,-500*rho*sc.cd*sc.areaToMass*norm(rel));
}
export function thirdBodyAcceleration(r,s,mu){
    validateMu(mu);const R=positive(norm(s)),d=subtract(s,r),D=positive(norm(d));
    // @eq FOR-007 — Equation (77)
    // Algebraic cancellation-safe form of mu*((s-r)/D³-s/R³).
    if(norm(r)/R>.1)return subtract(scale(unit(d),mu/D/D),scale(unit(s),mu/R/R));
    const u=scale(r,1/R),w=unit(s),q=dot(u,u)-2*dot(u,w),k=D/R;
    const delta=q*(1+k+k*k)/(1+k); // k³-1
    return scale(add(u,scale(w,delta)),-mu/D/D/k);
}
export function inCylindricalShadow(r,s,re){
    positive(re);const u=unit(s),along=dot(r,u);
    // @eq FOR-008 — Equation (78)
    return along<0&&norm(subtract(r,scale(u,along)))<re;
}
export function radiationAcceleration(r,s,re,pressure,au,sc){
    positive(au);positive(re);positive(sc.areaToMass);if(finite(pressure)<0||finite(sc.cr)<0)throw new RangeError('Negative radiation parameter');
    const d=subtract(r,s),dist=positive(norm(d));
    // @eq FOR-009 — Equation (79)
    return inCylindricalShadow(r,s,re)?[0,0,0]:scale(unit(d),pressure*sc.cr*sc.areaToMass*(au/dist)**2/1000);
}
function days(epoch){return epochMilliseconds(epoch)/86400000+(T.JD_UNIX_EPOCH-T.JD_J2000);}
export function approximateSun(epoch,au=B.AU){
    positive(au);const s=constants.SUN_SERIES,n=days(epoch),g=radians(s.g[0]+s.g[1]*n);
    // @eq FOR-010 — Equation (80)
    const l=radians(s.L[0]+s.L[1]*n+s.lon[0]*Math.sin(g)+s.lon[1]*Math.sin(2*g)),eps=radians(s.eps[0]+s.eps[1]*n),R=au*(s.R[0]+s.R[1]*Math.cos(g)+s.R[2]*Math.cos(2*g));
    return scale([Math.cos(l),Math.cos(eps)*Math.sin(l),Math.sin(eps)*Math.sin(l)],R);
}
export function approximateMoon(epoch){
    const m=constants.MOON_SERIES,t=days(epoch)/T.DAYS_PER_CENTURY;
    const sum=(terms,f)=>terms.reduce((a,[amp,p,w])=>a+amp*f(radians(p+w*t)),0);
    // @eq FOR-011 — Equation (81)
    const l=radians(m.lonBase[0]+m.lonBase[1]*t+sum(m.lonSin,Math.sin)),b=radians(sum(m.latSin,Math.sin)),p=radians(m.parallaxBase+sum(m.parallaxCos,Math.cos));
    const x=Math.cos(b)*Math.cos(l),y=Math.cos(b)*Math.sin(l),z=Math.sin(b);
    return scale([x,m.cosEps*y-m.sinEps*z,m.sinEps*y+m.cosEps*z],positive(m.parallaxRadius/Math.sin(p)));
}
export const forceIds=Object.freeze(['j2','j34','j22','drag','sun','moon','srp']);
export function createAcceleration({mu,earth,forces={},spacecraft={},dut1=0}={}){
    validateMu(mu);finite(dut1);forces={...forces};spacecraft={...spacecraft};earth=earth&&{...earth};
    for(const [id,on] of Object.entries(forces)){if(!forceIds.includes(id)||typeof on!=='boolean')throw new RangeError('Unknown or nonboolean force '+id);}
    if(Object.values(forces).some(Boolean)&&(!earth||earth.mu!==mu))throw new RangeError('Explicit matching Earth profile required');
    const C=earth&&{...G,...B,...earth};const sc={cd:2.2,cr:1.3,areaToMass:.01,solar:'mean',...spacecraft};
    let c22,s22;
    if(forces.j22){
        if(earth.C22!==undefined||earth.S22!==undefined){c22=finite(earth.C22);s22=finite(earth.S22);}
        else{c22=finite(earth.J22)*Math.cos(2*radians(earth.LON22));s22=earth.J22*Math.sin(2*radians(earth.LON22));}
    }
    if(['j2','j34','j22','drag','srp'].some(k=>forces[k]))positive(C.re);
    if(forces.j2)finite(C.J2);
    if(forces.j34){finite(C.J3);finite(C.J4);}
    if(forces.drag){finite(C.omegaE);positive(sc.areaToMass);if(finite(sc.cd)<0||!Object.hasOwn(D.SOLAR,sc.solar))throw new RangeError('Invalid drag parameters');}
    if(forces.srp){positive(sc.areaToMass);if(finite(sc.cr)<0)throw new RangeError('Invalid radiation coefficient');}
    if(forces.sun||forces.srp)positive(C.AU);
    if(forces.sun)validateMu(C.muSun);if(forces.moon)validateMu(C.muMoon);
    return (r,v,epoch)=>{
        vector3(v);let a=centralAcceleration(r,mu);const append=x=>{a=add(a,x);};
        // @eq FOR-012 — Equation (82)
        if(forces.j2)append(zonalAcceleration(r,mu,C.re,C.J2,2));
        if(forces.j34){append(zonalAcceleration(r,mu,C.re,C.J3,3));append(zonalAcceleration(r,mu,C.re,C.J4,4));}
        if(forces.j22)append(sectoralAcceleration(r,epoch,mu,C.re,c22,s22,dut1));
        if(forces.drag)append(dragAcceleration(r,v,C.re,C.omegaE,sc));
        const sun=forces.sun||forces.srp?approximateSun(epoch,C.AU):null;
        if(forces.sun)append(thirdBodyAcceleration(r,sun,C.muSun));
        if(forces.moon)append(thirdBodyAcceleration(r,approximateMoon(epoch),C.muMoon));
        if(forces.srp)append(radiationAcceleration(r,sun,C.re,R.P_SUN,C.AU,sc));
        return a;
    };
}

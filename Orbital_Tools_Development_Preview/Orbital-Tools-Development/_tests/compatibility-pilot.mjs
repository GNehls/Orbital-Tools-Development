// Isolated fixture: synchronous classic facade from a canonical ES module.
// Not a general transpiler, not a production packaging decision.
export function specificEnergy(r,v,mu) {
    // @eq ORB-001 — Equation (pending)
    return (v[0]**2+v[1]**2+v[2]**2)/2-mu/Math.hypot(...r);
}

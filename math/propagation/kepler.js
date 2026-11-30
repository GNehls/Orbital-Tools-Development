// Classic two-body compatibility API. All propagation is implemented in kepler.mjs.
(function(global){
    'use strict';
    const OM=global.OrbitMath;
    if(!OM)throw Error('kepler.js: load common.js first');
    OM.define('keplerPropagator',['vec'],function(C){
        const K=OM.canonical;
        const c2=psi=>K.stumpff(psi).C;
        const c3=psi=>K.stumpff(psi).S;
        const state=({r,v})=>({r,v});
        function universal(r0,v0,dt,mu=C.mu){return state(K.propagateUniversal(Array.from(r0),Array.from(v0),dt,mu));}
        function kepler(r0,v0,dt){return state(K.propagateKepler(Array.from(r0),Array.from(v0),dt,C.mu));}
        return {c2,c3,universal,kepler};
    });
})(typeof window!=='undefined'?window:globalThis);

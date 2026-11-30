// time.js
// Start time, Julian date, Greenwich mean sidereal time, and low-precision Sun and Moon positions
// (the series and their sources are in math/constants/shared.js). Used by the Cowell forces and the
// pages that turn Earth to the real date.
// No DOM. Load after math/common.js.
(function (global) {
    'use strict';

    const OM = global.OrbitMath;
    if (!OM) throw new Error('time.js: load math/common.js first');

    const LOAD_TIME_MS = OM.LOAD_TIME_MS;

    /* Time, sidereal time, Sun and Moon -------------------------------------------------------- */
    // The computer clock gives UTC, used here for UT1 and TT as well: the differences (under 1 s and
    // about 69 s) are far below what the low-precision Sun and Moon series resolve.
    OM.define('time', [], function (C, OC) {
        const D2R = Math.PI / 180;
        const T = OC.TIME;
        function toMs(epoch) {
            if (epoch === undefined || epoch === null) return LOAD_TIME_MS;
            if (epoch instanceof Date) return epoch.getTime();
            if (typeof epoch === 'number') return epoch;
            const ms = Date.parse(epoch);
            if (Number.isNaN(ms)) throw new Error(`Cannot read the start time "${epoch}"`);
            return ms;
        }
        const K=OM.canonical;
        const julianDate=ms=>K.julianDate(ms);
        const fromJD=jd=>(jd-T.JD_UNIX_EPOCH)*T.DAY_S*1000;
        function gmst(jd){return K.earthRotation(fromJD(jd)).theta;}
        function sunPosition(jd,AU=OC.THIRD_BODY.AU){return K.approximateSun(fromJD(jd),AU);}
        function moonPosition(jd){return K.approximateMoon(fromJD(jd));}
        return { LOAD_TIME_MS, toMs, julianDate, gmst, sunPosition, moonPosition };
    });
})(typeof window !== 'undefined' ? window : globalThis);

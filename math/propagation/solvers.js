// solvers.js
// Synchronous classic bootstrap and canonical RK4 / PD78 tableaus.
// Generated from math/index.mjs; rebuild with math/compatibility/build-classic.cjs.
// Each tableau is checked when this file loads.
// No DOM. Load after the constant files (it adds SOLVERS to window.OrbitConstants).
(function (global) {
    'use strict';

    const OC = global.OrbitConstants;
    if (!OC) throw new Error('solvers.js: load math/constants/shared.js first');

    // BEGIN GENERATED CANONICAL MODULES — do not edit
    const canonical = (()=>{
        const modules={"celestial/celestial.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.solarSiderealPeriods = solarSiderealPeriods;
exports.synodicPeriod = synodicPeriod;
exports.separationAngle = separationAngle;
exports.lunarPhaseGeometry = lunarPhaseGeometry;
exports.sunEarthMoonGeometry = sunEarthMoonGeometry;
exports.sampleSunEarthMoon = sampleSunEarthMoon;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const profiles_mjs_1 = require("../foundations/constants/profiles.mjs");
const time_mjs_1 = require("../time/time.mjs");
const frames_mjs_1 = require("../frames/frames.mjs");
const forces_mjs_1 = require("../propagation/forces.mjs");
const { TIME: T, THIRD_BODY: B, LESSON: L } = profiles_mjs_1.constants;
function positive(x) { if (!((0, vectors_mjs_1.finite)(x) > 0))
    throw new RangeError('Positive parameter required'); return x; }
function solarSiderealPeriods(solarDay = T.DAY_S, year = T.TROPICAL_YEAR_DAYS * T.DAY_S) {
    positive(solarDay);
    positive(year);
    const orbitalRate = vectors_mjs_1.TWO_PI / year, spinRate = vectors_mjs_1.TWO_PI / solarDay + orbitalRate, siderealDay = vectors_mjs_1.TWO_PI / spinRate;
    return { solarDay, year, siderealDay, orbitalRate, spinRate, extraRotation: orbitalRate * solarDay };
}
function synodicPeriod(periodA, periodB) {
    positive(periodA);
    positive(periodB);
    const f = Math.abs(1 / periodA - 1 / periodB);
    return f === 0 ? null : (0, vectors_mjs_1.finite)(1 / f);
}
function separationAngle(a, b) { const u = (0, vectors_mjs_1.unit)(a), v = (0, vectors_mjs_1.unit)(b); return Math.atan2((0, vectors_mjs_1.norm)((0, vectors_mjs_1.cross)(u, v)), (0, vectors_mjs_1.dot)(u, v)); }
function lunarPhaseGeometry(sun, moon, obliquity = (0, vectors_mjs_1.radians)(L.obliquityDeg)) {
    const elongation = separationAngle(sun, moon), moonToSun = (0, vectors_mjs_1.subtract)(sun, moon), moonToEarth = (0, vectors_mjs_1.scale)(moon, -1);
    const phaseAngle = separationAngle(moonToSun, moonToEarth), illuminatedFraction = Math.cos(phaseAngle / 2) ** 2;
    const Q = (0, frames_mjs_1.rotationX)(-(0, vectors_mjs_1.finite)(obliquity)), s = (0, vectors_mjs_1.matVec)(Q, sun), m = (0, vectors_mjs_1.matVec)(Q, moon);
    const longitudeOffset = Math.hypot(s[0], s[1]) <= 32 * Number.EPSILON * (0, vectors_mjs_1.norm)(s) || Math.hypot(m[0], m[1]) <= 32 * Number.EPSILON * (0, vectors_mjs_1.norm)(m) ? null : (0, vectors_mjs_1.wrapPositive)(Math.atan2(m[1], m[0]) - Math.atan2(s[1], s[0]), vectors_mjs_1.TWO_PI);
    return { elongation, phaseAngle, illuminatedFraction, longitudeOffset };
}
function sunEarthMoonGeometry(epoch, { muEarth, muMoon = B.muMoon, provider, model, axes, obliquity = (0, vectors_mjs_1.radians)(L.obliquityDeg), dut1 = 0 } = {}) {
    (0, profiles_mjs_1.validateMu)(muEarth);
    (0, profiles_mjs_1.validateMu)(muMoon);
    const epochMs = (0, time_mjs_1.epochMilliseconds)(epoch);
    if (provider !== undefined && (typeof provider !== 'function' || typeof model !== 'string' || !model.trim() || typeof axes !== 'string' || !axes.trim()))
        throw new TypeError('Custom provider requires model and axes identifiers');
    if (provider !== undefined && axes !== 'educational-equatorial')
        throw new RangeError('Convert provider positions to educational equatorial axes before use');
    const { sun, moon } = provider ? provider(epochMs) : { sun: (0, forces_mjs_1.approximateSun)(epochMs), moon: (0, forces_mjs_1.approximateMoon)(epochMs) };
    const moonCopy = moon.slice(), sunCopy = sun.slice();
    positive((0, vectors_mjs_1.norm)(sun));
    positive((0, vectors_mjs_1.norm)(moon));
    const earthFromSun = (0, vectors_mjs_1.scale)(sun, -1), moonFromSun = (0, vectors_mjs_1.subtract)(moon, sun), barycenter = (0, vectors_mjs_1.scale)(moon, muMoon / (muEarth + muMoon));
    const { Q } = (0, frames_mjs_1.earthFrame)(epochMs, dut1);
    const sunFixed = (0, vectors_mjs_1.matVec)(Q, sun), moonFixed = (0, vectors_mjs_1.matVec)(Q, moon);
    return { epochMs, model: provider ? model : 'legacy-low-order-solar-lunar-series', axes: 'educational-equatorial',
        geocentric: { earth: [0, 0, 0], sun: sunCopy, moon: moonCopy }, sunCentered: { sun: [0, 0, 0], earth: earthFromSun, moon: moonFromSun },
        earthMoonBarycentric: { earth: (0, vectors_mjs_1.scale)(barycenter, -1), moon: (0, vectors_mjs_1.subtract)(moon, barycenter), sun: (0, vectors_mjs_1.subtract)(sun, barycenter) },
        earthFixed: { earth: [0, 0, 0], sun: sunFixed, moon: moonFixed }, distances: { earthSun: (0, vectors_mjs_1.norm)(sun), earthMoon: (0, vectors_mjs_1.norm)(moon), sunMoon: (0, vectors_mjs_1.norm)(moonFromSun) },
        phase: lunarPhaseGeometry(sun, moon, obliquity) };
}
function sampleSunEarthMoon(epochs, options) {
    if (!Array.isArray(epochs) || epochs.length > 20000)
        throw new RangeError('Expected at most 20000 epochs');
    return Array.from(epochs, epoch => sunEarthMoonGeometry(epoch, options));
}

},
"foundations/constants/profiles.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.constants = void 0;
exports.getProfile = getProfile;
exports.validateMu = validateMu;
function deepFreeze(o) { if (o && typeof o === "object") {
    Object.values(o).forEach(deepFreeze);
    Object.freeze(o);
} return o; }
exports.constants = deepFreeze({
    "SETS": {
        "course": {
            "id": "course",
            "name": "Course constants",
            "mu": 398600.44,
            "re": 6378.137,
            "J2": 0.00108263,
            "omegaE": 0.000072921,
            "g0": 9.81,
            "J22": 0.0000018,
            "LON22": -15
        },
        "wgs84": {
            "id": "wgs84",
            "name": "WGS-84",
            "mu": 398600.4418,
            "re": 6378.137,
            "J2": 0.00108262668,
            "omegaE": 0.00007292115,
            "g0": 9.80665,
            "J22": 0.0000018154298665865448,
            "LON22": -14.92878457844176
        }
    },
    "TIME": {
        "DAY_S": 86400,
        "HOUR_S": 3600,
        "TROPICAL_YEAR_DAYS": 365.2422,
        "JULIAN_YEAR_DAYS": 365.25,
        "JD_UNIX_EPOCH": 2440587.5,
        "JD_J2000": 2451545,
        "DAYS_PER_CENTURY": 36525
    },
    "GRAVITY_FIELD": {
        "J3": -0.0000025327,
        "J4": -0.0000016196,
        "C22": 0.00000157446,
        "S22": -9.038038e-7
    },
    "THIRD_BODY": {
        "muSun": 132712440018,
        "muMoon": 4902.800066,
        "AU": 149597870.7
    },
    "RADIATION": {
        "solarConstant": 1361,
        "c": 299792458,
        "P_SUN": 0.00000453980733564685
    },
    "ATMOSPHERE": {
        "DENSITY": [
            [
                0,
                1.225,
                7.249
            ],
            [
                25,
                0.03899,
                6.349
            ],
            [
                30,
                0.01774,
                6.682
            ],
            [
                40,
                0.003972,
                7.554
            ],
            [
                50,
                0.001057,
                8.382
            ],
            [
                60,
                0.0003206,
                7.714
            ],
            [
                70,
                0.0000877,
                6.549
            ],
            [
                80,
                0.00001905,
                5.799
            ],
            [
                90,
                0.000003396,
                5.382
            ],
            [
                100,
                5.297e-7,
                5.877
            ],
            [
                110,
                9.661e-8,
                7.263
            ],
            [
                120,
                2.438e-8,
                9.473
            ],
            [
                130,
                8.484e-9,
                12.636
            ],
            [
                140,
                3.845e-9,
                16.149
            ],
            [
                150,
                2.07e-9,
                22.523
            ],
            [
                180,
                5.464e-10,
                29.74
            ],
            [
                200,
                2.789e-10,
                37.105
            ],
            [
                250,
                7.248e-11,
                45.546
            ],
            [
                300,
                2.418e-11,
                53.628
            ],
            [
                350,
                9.518e-12,
                53.298
            ],
            [
                400,
                3.725e-12,
                58.515
            ],
            [
                450,
                1.585e-12,
                60.828
            ],
            [
                500,
                6.967e-13,
                63.822
            ],
            [
                600,
                1.454e-13,
                71.835
            ],
            [
                700,
                3.614e-14,
                88.667
            ],
            [
                800,
                1.17e-14,
                124.64
            ],
            [
                900,
                5.245e-15,
                181.05
            ],
            [
                1000,
                3.019e-15,
                268
            ]
        ],
        "SOLAR": {
            "min": 0.4,
            "mean": 1,
            "max": 2.5
        },
        "AREA": {
            "feathered": 0.004,
            "nominal": 0.01,
            "windmill": 0.03
        }
    },
    "SUN_SERIES": {
        "L": [
            280.46,
            0.9856474
        ],
        "g": [
            357.528,
            0.9856003
        ],
        "lon": [
            1.915,
            0.02
        ],
        "eps": [
            23.439,
            -4e-7
        ],
        "R": [
            1.00014,
            -0.01671,
            -0.00014
        ]
    },
    "MOON_SERIES": {
        "lonBase": [
            218.32,
            481267.881
        ],
        "lonSin": [
            [
                6.29,
                135,
                477198.87
            ],
            [
                -1.27,
                259.3,
                -413335.36
            ],
            [
                0.66,
                235.7,
                890534.22
            ],
            [
                0.21,
                269.9,
                954397.74
            ],
            [
                -0.19,
                357.5,
                35999.05
            ],
            [
                -0.11,
                186.5,
                966404.03
            ]
        ],
        "latSin": [
            [
                5.13,
                93.3,
                483202.02
            ],
            [
                0.28,
                228.2,
                960400.89
            ],
            [
                -0.28,
                318.3,
                6003.15
            ],
            [
                -0.17,
                217.6,
                -407332.21
            ]
        ],
        "parallaxBase": 0.9508,
        "parallaxCos": [
            [
                0.0518,
                135,
                477198.87
            ],
            [
                0.0095,
                259.3,
                -413335.36
            ],
            [
                0.0078,
                235.7,
                890534.22
            ],
            [
                0.0028,
                269.9,
                954397.74
            ]
        ],
        "cosEps": 0.9175,
        "sinEps": 0.3978,
        "parallaxRadius": 6378.14
    },
    "GMST": [
        280.46061837,
        360.98564736629,
        0.000387933,
        -2.5833118057349522e-8
    ],
    "LESSON": {
        "rGeo": 42164,
        "nGeo": 0.0000729212,
        "muMoon": 4902.8,
        "dMoon": 384400,
        "muSun": 132712440018,
        "dSun": 149597870,
        "pSun": 0.00000454,
        "cd": 2.2,
        "cr": 1.3,
        "geoTiltPeriodYears": 53,
        "ssoRateDegPerDay": 0.9856,
        "criticalInc": [
            63.4349,
            116.5651
        ],
        "stableLon": [
            75,
            -105
        ],
        "unstableLon": [
            -15,
            165
        ],
        "moonPeakAccelGeo": 0.00000868,
        "eastWestDvPerYear": 1.715,
        "earthDegPerHour": 15,
        "rendezvousExample": {
            "mu": 398600.44,
            "re": 6378
        },
        "obliquityDeg": 23.44,
        "geoTiltMaxDeg": 15,
        "northSouthDv": {
            "moon": 36.9,
            "sun": 14.5,
            "total": 51.4
        },
        "areaSrp": {
            "dense": 0.01,
            "arrays": 0.04,
            "foil": 5
        }
    },
    "LIMITS": {
        "minSafeAltitude": 100,
        "reentryAltitude": 100,
        "decayCapYears": 200,
        "cowellMaxSteps": 1000000
    },
    "ORBIT_PRESETS": {
        "geo": {
            "key": "geo",
            "label": "GEO",
            "a": 42164,
            "i": 0,
            "raan": 0,
            "ecef": true
        },
        "gps": {
            "key": "gps",
            "label": "MEO",
            "a": 26562,
            "i": 55,
            "raan": 30,
            "ecef": false
        },
        "leo": {
            "key": "leo",
            "label": "LEO",
            "a": 7000,
            "i": 51.6,
            "raan": 30,
            "ecef": false
        }
    }
});
function getProfile(id) { if (!Object.hasOwn(exports.constants.SETS, id))
    throw new RangeError("Unknown constant profile"); return exports.constants.SETS[id]; }
function validateMu(mu) { if (!Number.isFinite(mu) || !(mu > 0))
    throw new RangeError("mu must be positive and finite"); return mu; }

},
"foundations/numerics.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.solveBracketed = solveBracketed;
exports.quinticHermite = quinticHermite;
exports.solveLinear = solveLinear;
const vectors_mjs_1 = require("./vectors.mjs");
function solveBracketed(f, lo, hi, { xTol = 1e-12, fTol = 1e-12, maxIterations = 128 } = {}) {
    if (typeof f !== 'function')
        throw new TypeError('Expected scalar function');
    [lo, hi, xTol, fTol].forEach(x => (0, vectors_mjs_1.finite)(x));
    if (!(lo < hi && xTol > 0 && fTol >= 0 && Number.isSafeInteger(maxIterations) && maxIterations > 0))
        throw new RangeError('Invalid bracket or solver controls');
    const evaluate = x => (0, vectors_mjs_1.finite)(f(x), 'function value');
    let a = lo, b = hi, fa = evaluate(a), fb = evaluate(b);
    const out = (root, value, iterations, converged, reason) => ({ root, residual: Math.abs(value), bracket: [a, b], iterations, converged, reason });
    if (fa === 0)
        return out(a, fa, 0, true, 'zero-residual');
    if (fb === 0)
        return out(b, fb, 0, true, 'zero-residual');
    if (Math.sign(fa) === Math.sign(fb))
        throw new RangeError('Root must be bracketed');
    for (let k = 1; k <= maxIterations; k++) {
        const mid = Number.isFinite(b - a) ? a + (b - a) / 2 : a / 2 + b / 2;
        const fm = evaluate(mid);
        if (fm === 0)
            return out(mid, fm, k, true, 'zero-residual');
        if ((b - a) <= xTol && Math.abs(fm) <= fTol)
            return out(mid, fm, k, true, 'tolerances');
        if (mid === a || mid === b)
            return out(mid, fm, k, false, 'floating-point-stagnation');
        if (Math.sign(fm) === Math.sign(fa)) {
            a = mid;
            fa = fm;
        }
        else {
            b = mid;
            fb = fm;
        }
    }
    const root = Math.abs(fa) <= Math.abs(fb) ? a : b;
    return out(root, root === a ? fa : fb, maxIterations, false, 'iteration-limit');
}
function quinticHermite(n0, n1, t) {
    for (const n of [n0, n1]) {
        (0, vectors_mjs_1.finite)(n.t);
        for (const k of ['r', 'v', 'a'])
            (0, vectors_mjs_1.vector3)(n[k], k);
    }
    (0, vectors_mjs_1.finite)(t);
    const h = n1.t - n0.t;
    if (!Number.isFinite(h) || h === 0 || t < Math.min(n0.t, n1.t) || t > Math.max(n0.t, n1.t))
        throw new RangeError('Invalid interpolation interval');
    if (t === n0.t || t === n1.t) {
        const n = t === n0.t ? n0 : n1;
        return { r: n.r.slice(), v: n.v.slice(), a: n.a.slice() };
    }
    const s = (t - n0.t) / h;
    const r = [], v = [], a = [];
    for (let i = 0; i < 3; i++) {
        const c0 = n0.r[i], c1 = h * n0.v[i], c2 = h * (h * n0.a[i]) / 2;
        const d0 = n1.r[i] - c0 - c1 - c2, d1 = h * n1.v[i] - c1 - 2 * c2, d2 = h * (h * n1.a[i]) - 2 * c2;
        const c3 = 10 * d0 - 4 * d1 + d2 / 2, c4 = -15 * d0 + 7 * d1 - d2, c5 = 6 * d0 - 3 * d1 + d2 / 2;
        r.push((0, vectors_mjs_1.finite)(c0 + s * (c1 + s * (c2 + s * (c3 + s * (c4 + s * c5))))));
        v.push((0, vectors_mjs_1.finite)((c1 + s * (2 * c2 + s * (3 * c3 + s * (4 * c4 + s * 5 * c5)))) / h));
        a.push((0, vectors_mjs_1.finite)(((2 * c2 + s * (6 * c3 + s * (12 * c4 + s * 20 * c5))) / h) / h));
    }
    return { r, v, a };
}
function solveLinear(A, b, { pivotTol = 1e-12 } = {}) {
    const n = Array.isArray(A) ? A.length : 0;
    const valid = (r) => Array.isArray(r) && r.length === n && Array.from({ length: n }, (_, j) => Number.isFinite(r[j])).every(Boolean);
    if (!n || !valid(b) || !Array.from({ length: n }, (_, i) => valid(A[i])).every(Boolean))
        throw new TypeError('Expected finite square system');
    (0, vectors_mjs_1.finite)(pivotTol);
    if (!(pivotTol >= 0 && pivotTol < 1))
        throw new RangeError('Invalid pivot tolerance');
    const M = A.map(r => r.slice()), y = b.slice(), scales = M.map(r => r.reduce((m, x) => Math.max(m, Math.abs(x)), 0));
    if (scales.some(s => s === 0))
        throw new RangeError('Singular matrix: zero row');
    for (let k = 0; k < n; k++) {
        let p = k;
        for (let i = k + 1; i < n; i++)
            if (Math.abs(M[i][k]) / scales[i] > Math.abs(M[p][k]) / scales[p])
                p = i;
        if (Math.abs(M[p][k]) / scales[p] <= pivotTol)
            throw new RangeError('Singular or small scaled pivot');
        [M[k], M[p]] = [M[p], M[k]];
        [y[k], y[p]] = [y[p], y[k]];
        [scales[k], scales[p]] = [scales[p], scales[k]];
        for (let i = k + 1; i < n; i++) {
            const m = (0, vectors_mjs_1.finite)(M[i][k] / M[k][k]);
            M[i][k] = 0;
            for (let j = k + 1; j < n; j++)
                M[i][j] = (0, vectors_mjs_1.finite)(M[i][j] - m * M[k][j]);
            y[i] = (0, vectors_mjs_1.finite)(y[i] - m * y[k]);
        }
    }
    const x = Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
        let s = y[i];
        for (let j = i + 1; j < n; j++)
            s = (0, vectors_mjs_1.finite)(s - M[i][j] * x[j]);
        x[i] = (0, vectors_mjs_1.finite)(s / M[i][i]);
    }
    return x;
}

},
"foundations/vectors.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TWO_PI = exports.R2D = exports.D2R = void 0;
exports.vector3 = vector3;
exports.finite = finite;
exports.dot = dot;
exports.cross = cross;
exports.norm = norm;
exports.unit = unit;
exports.add = add;
exports.subtract = subtract;
exports.scale = scale;
exports.matVec = matVec;
exports.transpose = transpose;
exports.matMul = matMul;
exports.determinant = determinant;
exports.radians = radians;
exports.degrees = degrees;
exports.wrapPositive = wrapPositive;
exports.wrapSigned = wrapSigned;
exports.wrap360 = wrap360;
exports.wrap180 = wrap180;
exports.wrapPi = wrapPi;
function vector3(a, name = 'vector') {
    if (!Array.isArray(a) || a.length !== 3 || !Number.isFinite(a[0]) || !Number.isFinite(a[1]) || !Number.isFinite(a[2]))
        throw new TypeError(`${name} must be a finite three-vector`);
    return a;
}
function finite(x, name = 'scalar') {
    if (!Number.isFinite(x))
        throw new TypeError(`${name} must be finite`);
    return x;
}
function result(x) {
    if (!Number.isFinite(x))
        throw new RangeError('Nonfinite arithmetic result');
    return x;
}
function checked(a) { result(a[0]); result(a[1]); result(a[2]); return a; }
function dot(a, b) {
    vector3(a);
    vector3(b);
    return result(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
}
function cross(a, b) {
    vector3(a);
    vector3(b);
    return checked([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]);
}
function norm(a) {
    vector3(a);
    return result(Math.hypot(a[0], a[1], a[2]));
}
function unit(a) {
    vector3(a);
    const m = Math.max(Math.abs(a[0]), Math.abs(a[1]), Math.abs(a[2]));
    if (m === 0)
        throw new RangeError('Zero vector has no unit direction');
    const b = [a[0] / m, a[1] / m, a[2] / m], n = Math.hypot(b[0], b[1], b[2]);
    return [b[0] / n, b[1] / n, b[2] / n];
}
function add(a, b) {
    vector3(a);
    vector3(b);
    return checked([a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
}
function subtract(a, b) {
    vector3(a);
    vector3(b);
    return checked([a[0] - b[0], a[1] - b[1], a[2] - b[2]]);
}
function scale(a, s) {
    vector3(a);
    finite(s);
    return checked([a[0] * s, a[1] * s, a[2] * s]);
}
function matrix3(A) {
    if (!Array.isArray(A) || A.length !== 3)
        throw new TypeError('Expected 3 by 3 matrix');
    for (let i = 0; i < 3; i++)
        vector3(A[i], `row ${i}`);
    return A;
}
function matVec(A, x) {
    matrix3(A);
    vector3(x);
    return A.map(row => dot(row, x));
}
function transpose(A) {
    matrix3(A);
    return [0, 1, 2].map(i => A.map(row => row[i]));
}
function matMul(A, B) {
    matrix3(A);
    const BT = transpose(B);
    return A.map(row => BT.map(col => dot(row, col)));
}
function determinant(A) {
    matrix3(A);
    return dot(A[0], cross(A[1], A[2]));
}
exports.D2R = Math.PI / 180, exports.R2D = 180 / Math.PI, exports.TWO_PI = 2 * Math.PI;
function radians(deg) { return result(finite(deg) * exports.D2R); }
function degrees(rad) { return result(finite(rad) * exports.R2D); }
function wrapPositive(x, period) {
    finite(x);
    finite(period);
    if (!(period > 0))
        throw new RangeError('Period must be positive');
    const r = x % period, w = r < 0 ? r + period : r;
    return w === 0 || w === period ? 0 : w;
}
function wrapSigned(x, period) {
    finite(x);
    finite(period);
    if (!(period > 0) || period / 2 === 0)
        throw new RangeError('Period must have a representable positive half');
    let r = x % period;
    if (r > period / 2)
        r -= period;
    if (r <= -period / 2)
        r += period;
    return r === 0 ? 0 : r;
}
function wrap360(deg) { return wrapPositive(deg, 360); }
function wrap180(deg) { return wrapSigned(deg, 360); }
function wrapPi(rad) { return wrapSigned(rad, exports.TWO_PI); }

},
"frames/frames.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rotationX = rotationX;
exports.rotationY = rotationY;
exports.rotationZ = rotationZ;
exports.pqwToEciMatrix = pqwToEciMatrix;
exports.validateRotation = validateRotation;
exports.rotatingState = rotatingState;
exports.inertialState = inertialState;
exports.earthFrame = earthFrame;
exports.eciToEcef = eciToEcef;
exports.ecefToEci = ecefToEci;
exports.ricBasis = ricBasis;
exports.ricFrame = ricFrame;
exports.relativeRic = relativeRic;
exports.chaseFromRic = chaseFromRic;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const time_mjs_1 = require("../time/time.mjs");
function rotationX(a) {
    const c = Math.cos((0, vectors_mjs_1.finite)(a)), s = Math.sin(a);
    return [[1, 0, 0], [0, c, -s], [0, s, c]];
}
function rotationY(a) {
    const c = Math.cos((0, vectors_mjs_1.finite)(a)), s = Math.sin(a);
    return [[c, 0, s], [0, 1, 0], [-s, 0, c]];
}
function rotationZ(a) {
    const c = Math.cos((0, vectors_mjs_1.finite)(a)), s = Math.sin(a);
    return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
}
function pqwToEciMatrix(raan, i, argp) {
    return (0, vectors_mjs_1.matMul)((0, vectors_mjs_1.matMul)(rotationZ(raan), rotationX(i)), rotationZ(argp));
}
function validateRotation(Q) {
    const G = (0, vectors_mjs_1.matMul)(Q, (0, vectors_mjs_1.transpose)(Q));
    if (G.some((row, i) => row.some((x, j) => Math.abs(x - (i === j ? 1 : 0)) > 1e-12)) || Math.abs((0, vectors_mjs_1.determinant)(Q) - 1) > 1e-12)
        throw new RangeError('Expected proper orthogonal rotation');
    return Q;
}
function rotatingState(r, v, Q, omega) {
    validateRotation(Q);
    const p = (0, vectors_mjs_1.matVec)(Q, r);
    return { r: p, v: (0, vectors_mjs_1.subtract)((0, vectors_mjs_1.matVec)(Q, v), (0, vectors_mjs_1.cross)(omega, p)) };
}
function inertialState(r, v, Q, omega) {
    validateRotation(Q);
    const QT = (0, vectors_mjs_1.transpose)(Q);
    return { r: (0, vectors_mjs_1.matVec)(QT, r), v: (0, vectors_mjs_1.matVec)(QT, (0, vectors_mjs_1.add)(v, (0, vectors_mjs_1.cross)(omega, r))) };
}
function earthFrame(epoch, dut1 = 0) {
    const { theta, rate } = (0, time_mjs_1.earthRotation)(epoch, dut1);
    return { Q: rotationZ(-theta), omega: [0, 0, rate], theta };
}
function eciToEcef(r, v, epoch, dut1 = 0) {
    const { Q, omega } = earthFrame(epoch, dut1);
    return rotatingState(r, v, Q, omega);
}
function ecefToEci(r, v, epoch, dut1 = 0) {
    const { Q, omega } = earthFrame(epoch, dut1);
    return inertialState(r, v, Q, omega);
}
function ricBasis(r, v) {
    const R = (0, vectors_mjs_1.norm)(r), V = (0, vectors_mjs_1.norm)(v);
    if (!(R > 0 && V > 0))
        throw new RangeError('RIC requires nonzero position and velocity');
    const er = (0, vectors_mjs_1.unit)(r), hv = (0, vectors_mjs_1.cross)(er, (0, vectors_mjs_1.unit)(v));
    if ((0, vectors_mjs_1.norm)(hv) <= 32 * Number.EPSILON)
        throw new RangeError('RIC plane undefined or numerically unresolved');
    const ei = (0, vectors_mjs_1.unit)((0, vectors_mjs_1.cross)((0, vectors_mjs_1.unit)(hv), er)), ec = (0, vectors_mjs_1.unit)((0, vectors_mjs_1.cross)(er, ei));
    return [er, ei, ec];
}
function ricFrame(r, v, a) {
    const Q = ricBasis(r, v), R = (0, vectors_mjs_1.norm)(r), vt = (0, vectors_mjs_1.dot)(v, Q[1]);
    const omega = [(0, vectors_mjs_1.finite)((0, vectors_mjs_1.dot)(a, Q[2]) / vt), 0, (0, vectors_mjs_1.finite)(vt / R)];
    return { Q, omega };
}
function relativeRic(target, chase) {
    const { Q, omega } = ricFrame(target.r, target.v, target.a);
    return rotatingState((0, vectors_mjs_1.subtract)(chase.r, target.r), (0, vectors_mjs_1.subtract)(chase.v, target.v), Q, omega);
}
function chaseFromRic(target, rho, rhoDot) {
    const { Q, omega } = ricFrame(target.r, target.v, target.a);
    const d = inertialState(rho, rhoDot, Q, omega);
    return { r: (0, vectors_mjs_1.add)(target.r, d.r), v: (0, vectors_mjs_1.add)(target.v, d.v) };
}

},
"ground-track/ground-track.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.groundTrackPoint = groundTrackPoint;
exports.uniformEarthAngle = uniformEarthAngle;
exports.groundTrackNodes = groundTrackNodes;
exports.groundTrackLongitudeShift = groundTrackLongitudeShift;
exports.sampleGroundTrack = sampleGroundTrack;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const frames_mjs_1 = require("../frames/frames.mjs");
const profiles_mjs_1 = require("../foundations/constants/profiles.mjs");
const propagate_mjs_1 = require("../propagation/propagate.mjs");
function groundTrackPoint(r, epoch, { dut1 = 0, rotationAngle } = {}) {
    const Q = rotationAngle === undefined ? (0, frames_mjs_1.earthFrame)(epoch, dut1).Q : (0, frames_mjs_1.rotationZ)(-(0, vectors_mjs_1.finite)(rotationAngle));
    const u = (0, vectors_mjs_1.matVec)(Q, (0, vectors_mjs_1.unit)(r));
    const horizontal = Math.hypot(u[0], u[1]);
    const latitude = Math.atan2(u[2], horizontal), longitude = horizontal <= 32 * Number.EPSILON ? null : (0, vectors_mjs_1.wrapPi)(Math.atan2(u[1], u[0]));
    return { unitEcef: u, latitude, longitude, radius: (0, vectors_mjs_1.norm)(r) };
}
function uniformEarthAngle(theta0, omega, t) {
    return (0, vectors_mjs_1.wrapPositive)((0, vectors_mjs_1.finite)(theta0) + (0, vectors_mjs_1.finite)(omega) * (0, vectors_mjs_1.finite)(t), vectors_mjs_1.TWO_PI);
}
function groundTrackNodes({ a, e, i, argp, nu }, mu) {
    (0, profiles_mjs_1.validateMu)(mu);
    for (const x of [a, e, i, argp, nu])
        (0, vectors_mjs_1.finite)(x);
    if (!(a > 0) || e < 0 || e >= 1 || i < 0 || i > Math.PI)
        throw new RangeError('Expected an ellipse and physical inclination');
    if (Math.abs(Math.sin(i)) <= 32 * Number.EPSILON)
        return { defined: false, reason: 'equatorial' };
    const M = f => { const E = Math.atan2(Math.sqrt((1 - e) * (1 + e)) * Math.sin(f), e + Math.cos(f)); return E - e * Math.sin(E); };
    const n = Math.sqrt(mu / a) / a, P = vectors_mjs_1.TWO_PI / n, cur = M(nu), up = M(-argp), down = M(Math.PI - argp);
    const elapsed = (0, vectors_mjs_1.wrapPositive)(cur - up, vectors_mjs_1.TWO_PI) / n;
    return { defined: true, period: P, sinceAscending: elapsed, nextAscending: P - elapsed, nextDescending: ((0, vectors_mjs_1.wrapPositive)(down - cur, vectors_mjs_1.TWO_PI) || vectors_mjs_1.TWO_PI) / n,
        ascendingRadius: a * (1 - e) * (1 + e) / (1 + e * Math.cos(argp)), descendingRadius: a * (1 - e) * (1 + e) / (1 - e * Math.cos(argp)) };
}
function groundTrackLongitudeShift(period, omega) {
    if (!((0, vectors_mjs_1.finite)(period) > 0))
        throw new RangeError('Positive period required');
    return (0, vectors_mjs_1.finite)(-(0, vectors_mjs_1.finite)(omega) * period);
}
function sampleGroundTrack(initial, times, options, { uniformRotation } = {}) {
    if (!Array.isArray(times) || times.length > 20000)
        throw new RangeError('Expected at most 20000 sample times');
    times.forEach(t => (0, vectors_mjs_1.finite)(t));
    const service = (0, propagate_mjs_1.createPropagationService)(initial, options), out = [];
    for (const t of times) {
        const state = service.stateAt(t);
        if (state.status !== 'ok')
            return { status: 'stopped', samples: out, stop: state.stop, lastState: state };
        const rotationAngle = uniformRotation === undefined ? undefined : uniformEarthAngle(uniformRotation.theta0, uniformRotation.omega, t);
        out.push({ t, epochMs: state.epochMs, r: state.r, v: state.v, ...groundTrackPoint(state.r, state.epochMs, { dut1: options.dut1, rotationAngle }) });
    }
    return { status: 'ok', samples: out, stop: null };
}

},
"index.mjs":function(module,exports,require){
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateMu = exports.getProfile = exports.constants = void 0;
__exportStar(require("./foundations/vectors.mjs"), exports);
__exportStar(require("./foundations/numerics.mjs"), exports);
var profiles_mjs_1 = require("./foundations/constants/profiles.mjs");
Object.defineProperty(exports, "constants", { enumerable: true, get: function () { return profiles_mjs_1.constants; } });
Object.defineProperty(exports, "getProfile", { enumerable: true, get: function () { return profiles_mjs_1.getProfile; } });
Object.defineProperty(exports, "validateMu", { enumerable: true, get: function () { return profiles_mjs_1.validateMu; } });
__exportStar(require("./time/time.mjs"), exports);
__exportStar(require("./frames/frames.mjs"), exports);
__exportStar(require("./orbital-elements/elements.mjs"), exports);
__exportStar(require("./propagation/kepler.mjs"), exports);
__exportStar(require("./propagation/integrators.mjs"), exports);
__exportStar(require("./propagation/forces.mjs"), exports);
__exportStar(require("./propagation/cowell.mjs"), exports);
__exportStar(require("./propagation/propagate.mjs"), exports);
__exportStar(require("./relative-motion/cw.mjs"), exports);
__exportStar(require("./relative-motion/exact.mjs"), exports);
__exportStar(require("./relative-motion/rmoe.mjs"), exports);
__exportStar(require("./propulsion/propulsion.mjs"), exports);
__exportStar(require("./maneuvers/maneuvers.mjs"), exports);
__exportStar(require("./relative-motion/maneuvers.mjs"), exports);
__exportStar(require("./ground-track/ground-track.mjs"), exports);
__exportStar(require("./celestial/celestial.mjs"), exports);
__exportStar(require("./secular/secular.mjs"), exports);

},
"maneuvers/maneuvers.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyImpulse = applyImpulse;
exports.gaussVariation = gaussVariation;
exports.targetOrbitImpulse = targetOrbitImpulse;
exports.planeChangeImpulse = planeChangeImpulse;
exports.combinedBurnMagnitude = combinedBurnMagnitude;
exports.hohmannTransfer = hohmannTransfer;
exports.coplanarRendezvous = coplanarRendezvous;
exports.coorbitalPhasing = coorbitalPhasing;
exports.executeManeuvers = executeManeuvers;
exports.rendezvousResidual = rendezvousResidual;
exports.planHohmann = planHohmann;
exports.planCircularRendezvous = planCircularRendezvous;
exports.planCoorbitalPhasing = planCoorbitalPhasing;
exports.planGaussImpulse = planGaussImpulse;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const profiles_mjs_1 = require("../foundations/constants/profiles.mjs");
const frames_mjs_1 = require("../frames/frames.mjs");
const elements_mjs_1 = require("../orbital-elements/elements.mjs");
const propagate_mjs_1 = require("../propagation/propagate.mjs");
const propulsion_mjs_1 = require("../propulsion/propulsion.mjs");
const numerics_mjs_1 = require("../foundations/numerics.mjs");
function pos(x) { (0, vectors_mjs_1.finite)(x); if (!(x > 0))
    throw new RangeError('Expected positive scalar'); return x; }
function nonneg(x) { (0, vectors_mjs_1.finite)(x); if (x < 0)
    throw new RangeError('Expected nonnegative scalar'); return x; }
function applyImpulse(state, dv, mu, { frame = 'ECI', reference = state } = {}) {
    (0, profiles_mjs_1.validateMu)(mu);
    (0, vectors_mjs_1.vector3)(state.r);
    (0, vectors_mjs_1.vector3)(state.v);
    (0, vectors_mjs_1.vector3)(dv);
    if (frame !== 'ECI' && frame !== 'RIC')
        throw new RangeError('Expected ECI or rectilinear RIC impulse');
    if (frame === 'RIC' && reference !== state && (state.t === undefined || reference.t !== state.t || (reference.status !== undefined && reference.status !== 'ok') || (state.epochMs !== undefined && reference.epochMs !== undefined && state.epochMs !== reference.epochMs)))
        throw new RangeError('RIC reference must be simultaneous');
    const inertialDv = frame === 'RIC' ? (0, vectors_mjs_1.matVec)((0, vectors_mjs_1.transpose)((0, frames_mjs_1.ricBasis)(reference.r, reference.v)), dv) : dv.slice();
    const r = state.r.slice(), v = (0, vectors_mjs_1.add)(state.v, inertialDv), before = (0, elements_mjs_1.elementsFromState)(state.r, state.v, mu), after = (0, elements_mjs_1.elementsFromState)(r, v, mu);
    const energyChange = (0, vectors_mjs_1.finite)((0, vectors_mjs_1.dot)(state.v, inertialDv) + (0, vectors_mjs_1.dot)(inertialDv, inertialDv) / 2), angularMomentumChange = (0, vectors_mjs_1.cross)(r, inertialDv);
    return { r, v, t: state.t, dv: inertialDv, magnitude: (0, vectors_mjs_1.norm)(inertialDv), before, after, energyChange, angularMomentumChange };
}
function gaussVariation(state, components, mu) {
    const o = (0, elements_mjs_1.elementsFromState)(state.r, state.v, mu);
    (0, vectors_mjs_1.vector3)(components);
    if (o.planeUnresolved || o.e < 1e-8 || Math.abs(Math.sin(o.i)) < 1e-8 || o.a === null)
        throw new RangeError('Gauss classical-element map singular or ill-conditioned');
    const [R, T, N] = components, { p, H: h, R: r, e, a, i, argp, nu } = o, u = argp + nu, s = Math.sin(nu), c = Math.cos(nu);
    const dp = 2 * p * r / h * T, da = 2 * a * a / h * (e * s * R + p / r * T), de = (p * s * R + ((p + r) * c + r * e) * T) / h;
    const di = r * Math.cos(u) / h * N, draan = r * Math.sin(u) / (h * Math.sin(i)) * N;
    const inPlane = (-p * c * R + (p + r) * s * T) / (h * e);
    const dargp = inPlane - Math.cos(i) * draan, dnu = -inPlane;
    return Object.fromEntries(Object.entries({ p: dp, a: da, e: de, i: di, raan: draan, argp: dargp, nu: dnu }).map(([k, v]) => [k, (0, vectors_mjs_1.finite)(v)]));
}
function targetOrbitImpulse(state, desired, mu, { positionTolerance = 1e-6 } = {}) {
    nonneg(positionTolerance);
    const target = (0, elements_mjs_1.stateFromElements)(desired, mu);
    if ((0, vectors_mjs_1.norm)((0, vectors_mjs_1.subtract)(target.r, state.r)) > positionTolerance)
        throw new RangeError('Target orbit state does not coincide with burn position');
    return applyImpulse(state, (0, vectors_mjs_1.subtract)(target.v, state.v), mu);
}
function planeChangeImpulse(state, normal, mu, { planeTolerance = 1e-12 } = {}) {
    if (!((0, vectors_mjs_1.finite)(planeTolerance) >= 0 && planeTolerance < 1e-3))
        throw new RangeError('Invalid plane tolerance');
    const er = (0, vectors_mjs_1.unit)(state.r), en = (0, vectors_mjs_1.unit)(normal), Q = (0, frames_mjs_1.ricBasis)(state.r, state.v);
    if (Math.abs((0, vectors_mjs_1.dot)(er, en)) > planeTolerance)
        throw new RangeError('Desired plane does not contain burn position');
    const v = (0, vectors_mjs_1.add)((0, vectors_mjs_1.scale)(er, (0, vectors_mjs_1.dot)(state.v, er)), (0, vectors_mjs_1.scale)((0, vectors_mjs_1.unit)((0, vectors_mjs_1.cross)(en, er)), (0, vectors_mjs_1.dot)(state.v, Q[1])));
    return applyImpulse(state, (0, vectors_mjs_1.subtract)(v, state.v), mu);
}
function combinedBurnMagnitude(v1, v2, angle) {
    nonneg(v1);
    nonneg(v2);
    (0, vectors_mjs_1.finite)(angle);
    if (angle < 0 || angle > Math.PI)
        throw new RangeError('Angle outside [0,pi]');
    return (0, vectors_mjs_1.finite)(Math.hypot(v2 - v1, 2 * Math.sqrt(v1) * Math.sqrt(v2) * Math.sin(angle / 2)));
}
function hohmannTransfer(r1, r2, mu) {
    pos(r1);
    pos(r2);
    (0, profiles_mjs_1.validateMu)(mu);
    const a = r1 / 2 + r2 / 2, time = Math.PI * a / Math.sqrt(mu / a), v1 = Math.sqrt(mu / r1), v2 = Math.sqrt(mu / r2), vt1 = v1 * Math.sqrt(r2 / a), vt2 = v2 * Math.sqrt(r1 / a);
    const dv1 = vt1 - v1, dv2 = v2 - vt2;
    return { a, time: (0, vectors_mjs_1.finite)(time), v1, v2, vt1, vt2, dv1, dv2, totalDv: (0, vectors_mjs_1.finite)(Math.abs(dv1) + Math.abs(dv2)) };
}
function coplanarRendezvous(rChase, rTarget, phase, mu) {
    (0, vectors_mjs_1.finite)(phase);
    const h = hohmannTransfer(rChase, rTarget, mu), nc = h.v1 / rChase, nt = h.v2 / rTarget;
    const desired = (0, vectors_mjs_1.wrapPositive)(nt * h.time - Math.PI, vectors_mjs_1.TWO_PI), rate = nc - nt;
    if (Math.abs(rate) <= 32 * Number.EPSILON * Math.max(nc, nt))
        return { status: 'same-rate', wait: null, desired, transfer: h };
    const wait = (0, vectors_mjs_1.finite)((0, vectors_mjs_1.wrapPositive)(Math.sign(rate) * (desired - (0, vectors_mjs_1.wrapPositive)(phase, vectors_mjs_1.TWO_PI)), vectors_mjs_1.TWO_PI) / Math.abs(rate));
    return { status: 'planned', wait, desired, arrivalTime: (0, vectors_mjs_1.finite)(wait + h.time), transfer: h };
}
function coorbitalPhasing(radius, phase, k, mu, { minRadius = 0 } = {}) {
    pos(radius);
    (0, profiles_mjs_1.validateMu)(mu);
    (0, vectors_mjs_1.finite)(phase);
    nonneg(minRadius);
    if (!Number.isSafeInteger(k) || k < 1)
        throw new RangeError('Positive integer revolution count required');
    const speed = Math.sqrt(mu / radius), n = speed / radius, phi = (0, vectors_mjs_1.wrapPi)(phase);
    const period = (0, vectors_mjs_1.finite)((vectors_mjs_1.TWO_PI + phi / k) / n), time = (0, vectors_mjs_1.finite)(k * period), a = (0, vectors_mjs_1.finite)(Math.cbrt(mu) * Math.pow(period / vectors_mjs_1.TWO_PI, 2 / 3)), rp = Math.min(radius, 2 * a - radius);
    if (!(rp > minRadius))
        return { status: 'infeasible-radius', rp, a, time };
    const vp = (0, vectors_mjs_1.finite)(speed * Math.sqrt(2 - radius / a)), dv1 = vp - speed;
    return { status: 'planned', period, time, a, rp, dv1, dv2: -dv1, totalDv: 2 * Math.abs(dv1) };
}
function executeManeuvers(initial, burns, endTime, options, { propulsion = null } = {}) {
    const start = initial.t ?? 0;
    (0, vectors_mjs_1.finite)(start);
    (0, vectors_mjs_1.finite)(endTime);
    if (endTime < start || !Array.isArray(burns))
        throw new RangeError('Invalid execution timeline');
    let prev = start;
    for (const b of burns) {
        (0, vectors_mjs_1.finite)(b.t);
        (0, vectors_mjs_1.vector3)(b.dv);
        if (b.t < prev || b.t > endTime)
            throw new RangeError('Burns must be ordered within execution interval');
        if (b.frame !== undefined && !['ECI', 'RIC'].includes(b.frame))
            throw new RangeError('Invalid burn frame');
        prev = b.t;
    }
    let state = { r: initial.r.slice(), v: initial.v.slice(), t: start }, mass = propulsion?.mass ?? null, totalDv = 0;
    const events = [];
    if (propulsion)
        (0, propulsion_mjs_1.impulsePropellant)(mass, 0, propulsion.isp, propulsion.g0, propulsion.dryMass);
    const massSensitive = Boolean(options.forces?.drag || options.forces?.srp);
    if (propulsion && massSensitive)
        pos(options.spacecraft?.areaToMass);
    function coast(t) {
        const coastOptions = propulsion && massSensitive ? { ...options, spacecraft: { ...options.spacecraft, areaToMass: options.spacecraft.areaToMass * propulsion.mass / mass } } : options;
        return (0, propagate_mjs_1.createPropagationService)(state, coastOptions).stateAt(t, { sampled: false });
    }
    const result = (status, stop = null) => ({ status, stop, state, events, totalDv, mass });
    for (const b of burns) {
        state = coast(b.t);
        if (state.status !== 'ok')
            return result('stopped', state.stop);
        const jump = applyImpulse(state, b.dv, options.mu, { frame: b.frame ?? 'ECI', reference: b.reference ?? state });
        const fuel = propulsion ? (0, propulsion_mjs_1.impulsePropellant)(mass, jump.magnitude, propulsion.isp, propulsion.g0, propulsion.dryMass) : null;
        if (fuel && !fuel.feasible)
            return result('insufficient-propellant');
        const prior = state;
        state = { r: jump.r, v: jump.v, t: b.t };
        totalDv = (0, vectors_mjs_1.finite)(totalDv + jump.magnitude);
        if (fuel)
            mass = Math.max(propulsion.dryMass, fuel.finalMass);
        events.push({ t: b.t, before: prior, after: state, dv: jump.dv, magnitude: jump.magnitude, mass });
    }
    state = coast(endTime);
    return state.status === 'ok' ? result('ok') : result('stopped', state.stop);
}
function rendezvousResidual(chase, target, { positionTolerance = 1e-6, velocityTolerance = 1e-9 } = {}) {
    nonneg(positionTolerance);
    nonneg(velocityTolerance);
    if (chase.status !== 'ok' || target.status !== 'ok' || !Number.isFinite(chase.epochMs) || chase.epochMs !== target.epochMs || chase.t !== target.t)
        throw new RangeError('Requires successful simultaneous propagated states');
    const dr = (0, vectors_mjs_1.subtract)(chase.r, target.r), dv = (0, vectors_mjs_1.subtract)(chase.v, target.v), positionError = (0, vectors_mjs_1.norm)(dr), velocityError = (0, vectors_mjs_1.norm)(dv);
    return { dr, dv, positionError, velocityError, success: positionError <= positionTolerance && velocityError <= velocityTolerance };
}
function planHohmann(state, r2, mu, { normal = null, planeChangeAt = 'arrival', minRadius = 0, circularTolerance = 1e-10 } = {}) {
    nonneg(minRadius);
    nonneg(circularTolerance);
    if (circularTolerance > 1e-3)
        throw new RangeError('Circular tolerance too large');
    if (!['departure', 'arrival'].includes(planeChangeAt))
        throw new RangeError('Invalid plane change location');
    const o = (0, elements_mjs_1.elementsFromState)(state.r, state.v, mu);
    if (o.planeUnresolved || o.energyKind !== 'elliptical' || o.e > circularTolerance)
        throw new RangeError('Circular initial orbit required');
    const h = hohmannTransfer(o.R, r2, mu);
    if (Math.min(o.R, r2) <= minRadius)
        throw new RangeError('Transfer intersects minimum radius');
    const er = (0, vectors_mjs_1.unit)(state.r), before = (0, vectors_mjs_1.unit)(o.h), after = normal === null ? before : (0, vectors_mjs_1.unit)(normal);
    if (Math.abs((0, vectors_mjs_1.dot)(after, er)) > 1e-12)
        throw new RangeError('Target plane must contain transfer apsides');
    const t0 = state.t ?? 0;
    (0, vectors_mjs_1.finite)(t0);
    const endTime = (0, vectors_mjs_1.finite)(t0 + h.time);
    const it = (0, vectors_mjs_1.unit)((0, vectors_mjs_1.cross)(planeChangeAt === 'departure' ? after : before, er)), i2 = (0, vectors_mjs_1.unit)((0, vectors_mjs_1.cross)(after, er));
    const dv1 = (0, vectors_mjs_1.subtract)((0, vectors_mjs_1.scale)(it, h.vt1), state.v), dv2 = (0, vectors_mjs_1.subtract)((0, vectors_mjs_1.scale)(it, h.vt2), (0, vectors_mjs_1.scale)(i2, h.v2));
    return { transfer: h, endTime, burns: [{ t: t0, dv: dv1 }, { t: endTime, dv: dv2 }], totalDv: (0, vectors_mjs_1.norm)(dv1) + (0, vectors_mjs_1.norm)(dv2), target: { r: (0, vectors_mjs_1.scale)(er, -r2), v: (0, vectors_mjs_1.scale)(i2, -h.v2) } };
}
function planCircularRendezvous(chase, target, mu, { minRadius = 0, circularTolerance = 1e-10 } = {}) {
    nonneg(minRadius);
    nonneg(circularTolerance);
    if (circularTolerance > 1e-3)
        throw new RangeError('Circular tolerance too large');
    const t0 = chase.t ?? 0;
    if (t0 !== (target.t ?? 0))
        throw new RangeError('Initial epochs must coincide');
    const c = (0, elements_mjs_1.elementsFromState)(chase.r, chase.v, mu), g = (0, elements_mjs_1.elementsFromState)(target.r, target.v, mu);
    if (c.planeUnresolved || g.planeUnresolved || c.energyKind !== 'elliptical' || g.energyKind !== 'elliptical' || Math.max(c.e, g.e) > circularTolerance || (0, vectors_mjs_1.norm)((0, vectors_mjs_1.subtract)((0, vectors_mjs_1.unit)(c.h), (0, vectors_mjs_1.unit)(g.h))) > 1e-10)
        throw new RangeError('Same-direction coplanar circular orbits required');
    if (Math.min(c.R, g.R) <= minRadius)
        throw new RangeError('Initial orbit intersects minimum radius');
    const er = (0, vectors_mjs_1.unit)(chase.r), et = (0, vectors_mjs_1.unit)((0, vectors_mjs_1.cross)((0, vectors_mjs_1.unit)(c.h), er));
    const phase = Math.atan2(-(0, vectors_mjs_1.dot)((0, vectors_mjs_1.unit)(target.r), et), (0, vectors_mjs_1.dot)((0, vectors_mjs_1.unit)(target.r), er)), timing = coplanarRendezvous(c.R, g.R, phase, mu);
    if (timing.status !== 'planned')
        return timing;
    const q = c.V / c.R * timing.wait, departure = { r: (0, vectors_mjs_1.scale)((0, vectors_mjs_1.add)((0, vectors_mjs_1.scale)(er, Math.cos(q)), (0, vectors_mjs_1.scale)(et, Math.sin(q))), c.R), v: (0, vectors_mjs_1.scale)((0, vectors_mjs_1.add)((0, vectors_mjs_1.scale)(er, -Math.sin(q)), (0, vectors_mjs_1.scale)(et, Math.cos(q))), c.V), t: t0 + timing.wait };
    return { ...planHohmann(departure, g.R, mu, { minRadius, circularTolerance }), status: 'planned', timing };
}
function planCoorbitalPhasing(chase, target, k, mu, { minRadius = 0, circularTolerance = 1e-10, radiusTolerance = 1e-6 } = {}) {
    nonneg(minRadius);
    nonneg(circularTolerance);
    if (circularTolerance > 1e-3)
        throw new RangeError('Circular tolerance too large');
    const t0 = chase.t ?? 0;
    if (t0 !== (target.t ?? 0))
        throw new RangeError('Initial epochs must coincide');
    const c = (0, elements_mjs_1.elementsFromState)(chase.r, chase.v, mu), g = (0, elements_mjs_1.elementsFromState)(target.r, target.v, mu);
    nonneg(radiusTolerance);
    if (c.planeUnresolved || g.planeUnresolved || c.energyKind !== 'elliptical' || g.energyKind !== 'elliptical' || Math.max(c.e, g.e) > circularTolerance || Math.abs(c.R - g.R) > radiusTolerance || (0, vectors_mjs_1.norm)((0, vectors_mjs_1.subtract)((0, vectors_mjs_1.unit)(c.h), (0, vectors_mjs_1.unit)(g.h))) > 1e-10)
        throw new RangeError('Same circular orbit required');
    const er = (0, vectors_mjs_1.unit)(chase.r), et = (0, vectors_mjs_1.unit)((0, vectors_mjs_1.cross)((0, vectors_mjs_1.unit)(c.h), er));
    const phase = Math.atan2(-(0, vectors_mjs_1.dot)((0, vectors_mjs_1.unit)(target.r), et), (0, vectors_mjs_1.dot)((0, vectors_mjs_1.unit)(target.r), er)), plan = coorbitalPhasing(c.R, phase, k, mu, { minRadius });
    if (plan.status !== 'planned')
        return plan;
    const dv = (0, vectors_mjs_1.scale)(et, plan.dv1), endTime = (0, vectors_mjs_1.finite)(t0 + plan.time);
    return { ...plan, endTime, burns: [{ t: t0, dv }, { t: endTime, dv: (0, vectors_mjs_1.scale)(dv, -1) }] };
}
function planGaussImpulse(state, changes, mu, { maxDeltaV, pivotTolerance = 1e-10 } = {}) {
    pos(maxDeltaV);
    const keys = Object.keys(changes);
    if (keys.length !== 3 || keys.some(k => !['p', 'a', 'e', 'i', 'raan', 'argp', 'nu'].includes(k)))
        throw new RangeError('Choose exactly three classical element changes');
    const columns = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(x => gaussVariation(state, x, mu));
    const A = keys.map(k => columns.map(c => c[k])), b = keys.map(k => (0, vectors_mjs_1.finite)(changes[k]));
    let dv;
    try {
        dv = (0, numerics_mjs_1.solveLinear)(A, b, { pivotTol: pivotTolerance });
    }
    catch (e) {
        if (e instanceof RangeError)
            return { status: 'singular-target' };
        throw e;
    }
    if ((0, vectors_mjs_1.norm)(dv) > maxDeltaV)
        return { status: 'impulse-budget', dv };
    const predicted = gaussVariation(state, dv, mu), jump = applyImpulse(state, dv, mu, { frame: 'RIC' });
    const actual = Object.fromEntries(keys.map(k => [k, ['raan', 'argp', 'nu', 'i'].includes(k) && jump.after[k] != null ? (0, vectors_mjs_1.wrapPi)(jump.after[k] - jump.before[k]) : jump.after[k] == null ? null : jump.after[k] - jump.before[k]]));
    return { status: 'planned', dv, predicted, actual, jump };
}

},
"orbital-elements/elements.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orbitalInvariants = orbitalInvariants;
exports.angleAbout = angleAbout;
exports.elementsFromState = elementsFromState;
exports.stateFromElements = stateFromElements;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const profiles_mjs_1 = require("../foundations/constants/profiles.mjs");
const frames_mjs_1 = require("../frames/frames.mjs");
function orbitalInvariants(r, v, mu) {
    (0, profiles_mjs_1.validateMu)(mu);
    const R = (0, vectors_mjs_1.norm)(r), V = (0, vectors_mjs_1.norm)(v);
    if (!(R > 0))
        throw new RangeError('Collision singularity: zero radius');
    const h = (0, vectors_mjs_1.cross)(r, v), H = (0, vectors_mjs_1.norm)(h);
    const kinetic = (0, vectors_mjs_1.dot)(v, v) / 2, potential = mu / R, energy = (0, vectors_mjs_1.finite)(kinetic - potential);
    const eVec = (0, vectors_mjs_1.subtract)((0, vectors_mjs_1.scale)((0, vectors_mjs_1.cross)(v, h), 1 / mu), (0, vectors_mjs_1.unit)(r)), e = (0, vectors_mjs_1.norm)(eVec);
    const p = (0, vectors_mjs_1.finite)(H * (H / mu));
    const energyScale = Math.max(kinetic, potential), relativeEnergy = energy / energyScale;
    const radial = V === 0 || H === 0;
    const planeUnresolved = radial || (0, vectors_mjs_1.norm)((0, vectors_mjs_1.cross)((0, vectors_mjs_1.unit)(r), (0, vectors_mjs_1.unit)(v))) <= 32 * Number.EPSILON;
    const energyKind = Math.abs(relativeEnergy) <= 32 * Number.EPSILON ? 'parabolic' : energy < 0 ? 'elliptical' : 'hyperbolic';
    const a = energyKind === 'parabolic' ? null : (0, vectors_mjs_1.finite)(-mu / (2 * energy));
    return { R, V, h, H, eVec, e, p, energy, a, relativeEnergy, radial, planeUnresolved, energyKind };
}
function angleAbout(a, b, axis) {
    const u = (0, vectors_mjs_1.unit)(a), v = (0, vectors_mjs_1.unit)(b), w = (0, vectors_mjs_1.unit)(axis);
    return (0, vectors_mjs_1.wrapPositive)(Math.atan2((0, vectors_mjs_1.dot)((0, vectors_mjs_1.cross)(u, v), w), (0, vectors_mjs_1.dot)(u, v)), vectors_mjs_1.TWO_PI);
}
function elementsFromState(r, v, mu, { circularTol = 1e-10, equatorialTol = 1e-10 } = {}) {
    for (const t of [circularTol, equatorialTol])
        if (!Number.isFinite(t) || t < 0 || t >= 1e-2)
            throw new RangeError('Invalid angular singularity tolerance');
    const inv = orbitalInvariants(r, v, mu);
    if (inv.planeUnresolved)
        return { ...inv, kind: inv.radial ? 'radial' : 'near-radial', i: null, raan: null, argp: null, nu: null, angles: { i: null, raan: null, argp: null, nu: null }, canonical: null };
    const n = [-inv.h[1], inv.h[0], 0], N = (0, vectors_mjs_1.norm)(n), i = Math.atan2(N, inv.h[2]);
    const circular = inv.energyKind === 'elliptical' && inv.e <= circularTol, equatorial = N / inv.H <= equatorialTol;
    const x = [1, 0, 0], z = [0, 0, 1];
    const raan = equatorial ? 0 : angleAbout(x, n, z);
    const argp = circular ? 0 : angleAbout(equatorial ? x : n, inv.eVec, inv.h);
    const nu = angleAbout(circular ? (equatorial ? x : n) : inv.eVec, r, inv.h);
    const angles = { i, raan: equatorial ? null : raan, argp: circular || equatorial ? null : argp, nu: circular ? null : nu };
    return { ...inv, kind: circular ? 'circular' : inv.energyKind, i, raan: angles.raan, argp: angles.argp, nu: angles.nu, angles, circular, equatorial, canonical: { p: inv.p, e: circular ? 0 : inv.e, i: equatorial ? (inv.h[2] < 0 ? Math.PI : 0) : i, raan, argp, nu }, alternateAngle: circular ? (equatorial ? 'oriented true longitude' : 'argument of latitude') : equatorial ? 'oriented longitude of periapsis' : null };
}
function stateFromElements({ p, e, i, raan, argp, nu }, mu) {
    (0, profiles_mjs_1.validateMu)(mu);
    for (const x of [p, e, i, raan, argp, nu])
        (0, vectors_mjs_1.finite)(x);
    if (!(p > 0) || e < 0 || i < 0 || i > Math.PI)
        throw new RangeError('Require p>0, e>=0, inclination in [0,pi]');
    const c = Math.cos(nu), s = Math.sin(nu), den = 1 + e * c;
    if (!(den > 0))
        throw new RangeError('True anomaly outside physical conic branch');
    const R = (0, vectors_mjs_1.finite)(p / den), rp = (0, vectors_mjs_1.scale)([c, s, 0], R);
    const vp = (0, vectors_mjs_1.scale)([-s, e + c, 0], Math.sqrt(mu / p));
    const Q = (0, frames_mjs_1.pqwToEciMatrix)(raan, i, argp);
    return { r: (0, vectors_mjs_1.matVec)(Q, rp), v: (0, vectors_mjs_1.matVec)(Q, vp) };
}

},
"propagation/cowell.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cowellDerivative = cowellDerivative;
exports.dynamicalTime = dynamicalTime;
exports.periapsisTime = periapsisTime;
exports.createCowellStepper = createCowellStepper;
exports.propagateCowell = propagateCowell;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const profiles_mjs_1 = require("../foundations/constants/profiles.mjs");
const time_mjs_1 = require("../time/time.mjs");
const forces_mjs_1 = require("./forces.mjs");
const integrators_mjs_1 = require("./integrators.mjs");
function cowellDerivative(acceleration, epoch) {
    const ms = (0, time_mjs_1.epochMilliseconds)(epoch);
    return (t, y) => { const v = [y[3], y[4], y[5]], a = acceleration([y[0], y[1], y[2]], v, ms + t * 1000); return [v[0], v[1], v[2], a[0], a[1], a[2]]; };
}
function dynamicalTime(r, v, mu) {
    (0, profiles_mjs_1.validateMu)(mu);
    const R = (0, vectors_mjs_1.norm)(r);
    if (!(R > 0))
        throw new RangeError('Point-mass collision');
    return Math.min(R / Math.sqrt(mu / R), R / ((0, vectors_mjs_1.norm)(v) || Number.MIN_VALUE));
}
function periapsisTime(r, v, mu) {
    (0, profiles_mjs_1.validateMu)(mu);
    const R = (0, vectors_mjs_1.norm)(r), u = (0, vectors_mjs_1.scale)(v, 1 / Math.sqrt(mu / R)), w = (0, vectors_mjs_1.scale)(r, 1 / R), h = (0, vectors_mjs_1.norm)((0, vectors_mjs_1.cross)(w, u)), e = (0, vectors_mjs_1.norm)((0, vectors_mjs_1.cross)(u, (0, vectors_mjs_1.cross)(w, u)).map((x, i) => x - w[i]));
    const p = R * h * h, rp = p / (1 + e);
    return rp > 0 ? rp / Math.sqrt(mu * (1 + e) / rp) : dynamicalTime(r, v, mu);
}
function createCowellStepper(options = {}) {
    const { mu, solver = 'PD78', rtol = 1e-12, atolPosition = 1e-12, atolVelocity = 1e-12, stepsPerOrbit = 1000, maxStep = Infinity, maxSteps = 1000000, minRadius = 0 } = options;
    (0, profiles_mjs_1.validateMu)(mu);
    if (!['PD78', 'RK4'].includes(solver))
        throw new RangeError('Only RK4 and PD78 supported');
    if (![rtol, atolPosition, atolVelocity, stepsPerOrbit].every(x => Number.isFinite(x) && x > 0) || !Number.isSafeInteger(maxSteps) || maxSteps < 1 || !(typeof maxStep === 'number' && maxStep > 0) || !Number.isFinite(minRadius) || minRadius < 0 || stepsPerOrbit < 10)
        throw new RangeError('Invalid integration options');
    const accel = (0, forces_mjs_1.createAcceleration)(options);
    return function integrate(r, v, dt, epoch, onStep) {
        (0, vectors_mjs_1.vector3)(r);
        (0, vectors_mjs_1.vector3)(v);
        (0, vectors_mjs_1.finite)(dt);
        const deriv = cowellDerivative(accel, epoch), guard = y => { if (minRadius === 0 ? (y[0] === 0 && y[1] === 0 && y[2] === 0) : !(Math.hypot(y[0], y[1], y[2]) > minRadius))
            throw new RangeError('Minimum radius reached'); };
        const f = (t, y) => { guard(y); return deriv(t, y); };
        let y = [...r, ...v], t = 0, steps = 0, rejected = 0, evals = 0;
        guard(y);
        if (dt === 0)
            return { r: r.slice(), v: v.slice(), t, steps, rejected, evals, solver };
        const direction = Math.sign(dt), span = Math.abs(dt), atol = [atolPosition, atolPosition, atolPosition, atolVelocity, atolVelocity, atolVelocity];
        const local = (y) => 2 * Math.PI / stepsPerOrbit * dynamicalTime(y.slice(0, 3), y.slice(3), mu);
        let count = 0, fixed = 0;
        if (solver === 'RK4') {
            const nominal = Math.min(maxStep, 2 * Math.PI / stepsPerOrbit * periapsisTime(r, v, mu), local(y));
            count = Math.ceil(span / nominal);
            fixed = span / count;
            if (!Number.isSafeInteger(count) || count < 1 || count > maxSteps)
                throw new RangeError('Step budget exceeded');
        }
        let h = solver === 'RK4' ? fixed : Math.min(maxStep, span, dynamicalTime(r, v, mu) / 10);
        while (direction * (dt - t) > 0) {
            if (steps + rejected >= maxSteps)
                throw new RangeError('Step budget exceeded');
            if (solver === 'RK4' && Math.min(h, Math.abs(dt - t)) > local(y) * (1 + 1e-10))
                throw new RangeError('Fixed RK4 step no longer resolves local motion; reduce maxStep');
            const remaining = Math.abs(dt - t);
            const size = solver === 'RK4' ? Math.abs((steps + 1 === count ? dt : dt * (steps + 1) / count) - t) : Math.min(h, remaining, maxStep, dynamicalTime(y.slice(0, 3), y.slice(3), mu) / 4), step = direction * size;
            if (!(size > 0) || t + step === t)
                throw new RangeError('Step underflow');
            const res = (0, integrators_mjs_1.rkStep)(solver, f, t, y, step);
            evals += res.evals;
            const e = res.error ? (0, integrators_mjs_1.errorRatio)(y, res.y, res.error, rtol, atol) : 0;
            if (!Number.isFinite(e))
                throw new RangeError('Nonfinite error estimate');
            if (e <= 1) {
                guard(res.y);
                y = res.y;
                t = solver === 'RK4' ? (steps + 1 === count ? dt : dt * (steps + 1) / count) : (size === remaining ? dt : t + step);
                steps++;
            }
            else
                rejected++;
            if (onStep)
                onStep({ t, step, errorRatio: e, accepted: e <= 1, stages: res.stages.map(k => k.slice()), trial: res.y.slice() });
            if (solver === 'PD78')
                h = size * (0, integrators_mjs_1.stepFactor)(e);
        }
        return { r: y.slice(0, 3), v: y.slice(3), t, steps, rejected, evals, solver };
    };
}
function propagateCowell(r, v, dt, options = {}) {
    return createCowellStepper(options)(r, v, dt, options.epoch, options.onStep);
}

},
"propagation/forces.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.forceIds = void 0;
exports.centralAcceleration = centralAcceleration;
exports.zonalAcceleration = zonalAcceleration;
exports.sectoralAcceleration = sectoralAcceleration;
exports.atmosphericDensity = atmosphericDensity;
exports.dragAcceleration = dragAcceleration;
exports.thirdBodyAcceleration = thirdBodyAcceleration;
exports.inCylindricalShadow = inCylindricalShadow;
exports.radiationAcceleration = radiationAcceleration;
exports.approximateSun = approximateSun;
exports.approximateMoon = approximateMoon;
exports.createAcceleration = createAcceleration;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const profiles_mjs_1 = require("../foundations/constants/profiles.mjs");
const time_mjs_1 = require("../time/time.mjs");
const time_mjs_2 = require("../time/time.mjs");
const { GRAVITY_FIELD: G, THIRD_BODY: B, ATMOSPHERE: D, RADIATION: R, TIME: T } = profiles_mjs_1.constants;
const moonTerms = Object.fromEntries(['lonSin', 'latSin', 'parallaxCos'].map(k => [k, Float64Array.from(profiles_mjs_1.constants.MOON_SERIES[k].flat())]));
const densityRows = Float64Array.from(D.DENSITY.flat());
function positive(x) { if (!((0, vectors_mjs_1.finite)(x) > 0))
    throw new RangeError('Expected positive parameter'); return x; }
function centralAcceleration(r, mu) {
    const radius = positive((0, vectors_mjs_1.norm)(r));
    (0, profiles_mjs_1.validateMu)(mu);
    return (0, vectors_mjs_1.scale)(r.map(x => x / radius), -mu / radius / radius);
}
function zonalAcceleration(r, mu, re, J, degree) {
    (0, profiles_mjs_1.validateMu)(mu);
    positive(re);
    (0, vectors_mjs_1.finite)(J);
    const R = positive((0, vectors_mjs_1.norm)(r)), u = [r[0] / R, r[1] / R, r[2] / R], s = u[2];
    const pair = degree === 2 ? [(3 * s * s - 1) / 2, 3 * s] : degree === 3 ? [(5 * s ** 3 - 3 * s) / 2, (15 * s * s - 3) / 2] : degree === 4 ? [(35 * s ** 4 - 30 * s * s + 3) / 8, (140 * s ** 3 - 60 * s) / 8] : null;
    if (!pair)
        throw new RangeError('Unsupported zonal degree');
    const [P, dP] = pair;
    const q = (degree + 1) * P + s * dP;
    return (0, vectors_mjs_1.scale)([u[0] * q, u[1] * q, u[2] * q - dP], mu / R / R * J * (re / R) ** degree);
}
function sectoralAcceleration(r, epoch, mu, re, C22, S22, dut1 = 0) {
    (0, profiles_mjs_1.validateMu)(mu);
    positive(re);
    (0, vectors_mjs_1.finite)(C22);
    (0, vectors_mjs_1.finite)(S22);
    const { theta } = (0, time_mjs_1.earthRotation)(epoch, dut1), ct = Math.cos(theta), st = Math.sin(theta), R = positive((0, vectors_mjs_1.norm)(r)), x = (ct * r[0] + st * r[1]) / R, y = (-st * r[0] + ct * r[1]) / R, z = r[2] / R;
    const F = C22 * (x * x - y * y) + 2 * S22 * x * y;
    const a = (0, vectors_mjs_1.scale)([2 * (C22 * x + S22 * y) - 5 * F * x, 2 * (S22 * x - C22 * y) - 5 * F * y, -5 * F * z], 3 * mu / R / R * (re / R) ** 2);
    return [(0, vectors_mjs_1.finite)(ct * a[0] - st * a[1]), (0, vectors_mjs_1.finite)(st * a[0] + ct * a[1]), a[2]];
}
function atmosphericDensity(h, solar = 'mean') {
    (0, vectors_mjs_1.finite)(h);
    if (h < 0)
        throw new RangeError('Atmosphere model below reference surface');
    if (!Object.hasOwn(D.SOLAR, solar))
        throw new RangeError('Unknown solar activity');
    let i = 0;
    while (i + 3 < densityRows.length && densityRows[i + 3] <= h)
        i += 3;
    return (0, vectors_mjs_1.finite)(D.SOLAR[solar] * densityRows[i + 1] * Math.exp(-(h - densityRows[i]) / densityRows[i + 2]));
}
function dragAcceleration(r, v, re, omega, sc) {
    positive(re);
    (0, vectors_mjs_1.finite)(omega);
    positive(sc.areaToMass);
    if ((0, vectors_mjs_1.finite)(sc.cd) < 0)
        throw new RangeError('Negative drag coefficient');
    (0, vectors_mjs_1.vector3)(v);
    const rho = atmosphericDensity((0, vectors_mjs_1.norm)(r) - re, sc.solar), rel = [v[0] + omega * r[1], v[1] - omega * r[0], v[2]];
    return (0, vectors_mjs_1.scale)(rel, -500 * rho * sc.cd * sc.areaToMass * (0, vectors_mjs_1.norm)(rel));
}
function thirdBodyAcceleration(r, s, mu) {
    (0, profiles_mjs_1.validateMu)(mu);
    const R = positive((0, vectors_mjs_1.norm)(s)), d = (0, vectors_mjs_1.subtract)(s, r), D = positive((0, vectors_mjs_1.norm)(d));
    if ((0, vectors_mjs_1.norm)(r) / R > .1)
        return (0, vectors_mjs_1.subtract)((0, vectors_mjs_1.scale)((0, vectors_mjs_1.unit)(d), mu / D / D), (0, vectors_mjs_1.scale)((0, vectors_mjs_1.unit)(s), mu / R / R));
    const u = [r[0] / R, r[1] / R, r[2] / R], w = [s[0] / R, s[1] / R, s[2] / R], q = (0, vectors_mjs_1.dot)(u, u) - 2 * (0, vectors_mjs_1.dot)(u, w), k = D / R;
    const delta = q * (1 + k + k * k) / (1 + k);
    return (0, vectors_mjs_1.scale)([u[0] + w[0] * delta, u[1] + w[1] * delta, u[2] + w[2] * delta], -mu / D / D / k);
}
function inCylindricalShadow(r, s, re) {
    positive(re);
    const R = positive((0, vectors_mjs_1.norm)(s)), u = [s[0] / R, s[1] / R, s[2] / R], along = (0, vectors_mjs_1.dot)(r, u);
    return along < 0 && Math.hypot(r[0] - u[0] * along, r[1] - u[1] * along, r[2] - u[2] * along) < re;
}
function radiationAcceleration(r, s, re, pressure, au, sc) {
    positive(au);
    positive(re);
    positive(sc.areaToMass);
    if ((0, vectors_mjs_1.finite)(pressure) < 0 || (0, vectors_mjs_1.finite)(sc.cr) < 0)
        throw new RangeError('Negative radiation parameter');
    const d = (0, vectors_mjs_1.subtract)(r, s), dist = positive((0, vectors_mjs_1.norm)(d));
    return inCylindricalShadow(r, s, re) ? [0, 0, 0] : (0, vectors_mjs_1.scale)([d[0] / dist, d[1] / dist, d[2] / dist], pressure * sc.cr * sc.areaToMass * (au / dist) ** 2 / 1000);
}
function days(epoch) { return (0, time_mjs_2.epochMilliseconds)(epoch) / 86400000 + (T.JD_UNIX_EPOCH - T.JD_J2000); }
function approximateSun(epoch, au = B.AU) {
    positive(au);
    const s = profiles_mjs_1.constants.SUN_SERIES, n = days(epoch), g = (0, vectors_mjs_1.radians)(s.g[0] + s.g[1] * n);
    const l = (0, vectors_mjs_1.radians)(s.L[0] + s.L[1] * n + s.lon[0] * Math.sin(g) + s.lon[1] * Math.sin(2 * g)), eps = (0, vectors_mjs_1.radians)(s.eps[0] + s.eps[1] * n), R = au * (s.R[0] + s.R[1] * Math.cos(g) + s.R[2] * Math.cos(2 * g));
    return (0, vectors_mjs_1.scale)([Math.cos(l), Math.cos(eps) * Math.sin(l), Math.sin(eps) * Math.sin(l)], R);
}
function approximateMoon(epoch) {
    const m = profiles_mjs_1.constants.MOON_SERIES, t = days(epoch) / T.DAYS_PER_CENTURY;
    const sum = (terms, f) => { let a = 0; for (let i = 0; i < terms.length; i += 3)
        a += terms[i] * f((0, vectors_mjs_1.radians)(terms[i + 1] + terms[i + 2] * t)); return a; };
    const l = (0, vectors_mjs_1.radians)(m.lonBase[0] + m.lonBase[1] * t + sum(moonTerms.lonSin, Math.sin)), b = (0, vectors_mjs_1.radians)(sum(moonTerms.latSin, Math.sin)), p = (0, vectors_mjs_1.radians)(m.parallaxBase + sum(moonTerms.parallaxCos, Math.cos));
    const x = Math.cos(b) * Math.cos(l), y = Math.cos(b) * Math.sin(l), z = Math.sin(b);
    return (0, vectors_mjs_1.scale)([x, m.cosEps * y - m.sinEps * z, m.sinEps * y + m.cosEps * z], positive(m.parallaxRadius / Math.sin(p)));
}
exports.forceIds = Object.freeze(['j2', 'j34', 'j22', 'drag', 'sun', 'moon', 'srp']);
function createAcceleration({ mu, earth, forces = {}, spacecraft = {}, dut1 = 0 } = {}) {
    (0, profiles_mjs_1.validateMu)(mu);
    (0, vectors_mjs_1.finite)(dut1);
    forces = { ...forces };
    spacecraft = { ...spacecraft };
    earth = earth && { ...earth };
    for (const [id, on] of Object.entries(forces)) {
        if (!exports.forceIds.includes(id) || typeof on !== 'boolean')
            throw new RangeError('Unknown or nonboolean force ' + id);
    }
    if (Object.values(forces).some(Boolean) && (!earth || earth.mu !== mu))
        throw new RangeError('Explicit matching Earth profile required');
    const C = earth && { ...G, ...B, ...earth };
    const sc = { cd: 2.2, cr: 1.3, areaToMass: .01, solar: 'mean', ...spacecraft };
    let c22, s22;
    if (forces.j22) {
        if (earth.C22 !== undefined || earth.S22 !== undefined) {
            c22 = (0, vectors_mjs_1.finite)(earth.C22);
            s22 = (0, vectors_mjs_1.finite)(earth.S22);
        }
        else {
            c22 = (0, vectors_mjs_1.finite)(earth.J22) * Math.cos(2 * (0, vectors_mjs_1.radians)(earth.LON22));
            s22 = earth.J22 * Math.sin(2 * (0, vectors_mjs_1.radians)(earth.LON22));
        }
    }
    if (['j2', 'j34', 'j22', 'drag', 'srp'].some(k => forces[k]))
        positive(C.re);
    if (forces.j2)
        (0, vectors_mjs_1.finite)(C.J2);
    if (forces.j34) {
        (0, vectors_mjs_1.finite)(C.J3);
        (0, vectors_mjs_1.finite)(C.J4);
    }
    if (forces.drag) {
        (0, vectors_mjs_1.finite)(C.omegaE);
        positive(sc.areaToMass);
        if ((0, vectors_mjs_1.finite)(sc.cd) < 0 || !Object.hasOwn(D.SOLAR, sc.solar))
            throw new RangeError('Invalid drag parameters');
    }
    if (forces.srp) {
        positive(sc.areaToMass);
        if ((0, vectors_mjs_1.finite)(sc.cr) < 0)
            throw new RangeError('Invalid radiation coefficient');
    }
    if (forces.sun || forces.srp)
        positive(C.AU);
    if (forces.sun)
        (0, profiles_mjs_1.validateMu)(C.muSun);
    if (forces.moon)
        (0, profiles_mjs_1.validateMu)(C.muMoon);
    return (r, v, epoch) => {
        (0, vectors_mjs_1.vector3)(v);
        const a = centralAcceleration(r, mu);
        const append = x => { a[0] = (0, vectors_mjs_1.finite)(a[0] + x[0]); a[1] = (0, vectors_mjs_1.finite)(a[1] + x[1]); a[2] = (0, vectors_mjs_1.finite)(a[2] + x[2]); };
        if (forces.j2)
            append(zonalAcceleration(r, mu, C.re, C.J2, 2));
        if (forces.j34) {
            append(zonalAcceleration(r, mu, C.re, C.J3, 3));
            append(zonalAcceleration(r, mu, C.re, C.J4, 4));
        }
        if (forces.j22)
            append(sectoralAcceleration(r, epoch, mu, C.re, c22, s22, dut1));
        if (forces.drag)
            append(dragAcceleration(r, v, C.re, C.omegaE, sc));
        const sun = forces.sun || forces.srp ? approximateSun(epoch, C.AU) : null;
        if (forces.sun)
            append(thirdBodyAcceleration(r, sun, C.muSun));
        if (forces.moon)
            append(thirdBodyAcceleration(r, approximateMoon(epoch), C.muMoon));
        if (forces.srp)
            append(radiationAcceleration(r, sun, C.re, C.P_SUN ?? R.P_SUN, C.AU, sc));
        return a;
    };
}

},
"propagation/integrators.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TABLEAUS = void 0;
exports.rkStep = rkStep;
exports.errorRatio = errorRatio;
exports.stepFactor = stepFactor;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
function freeze(x) { if (x && typeof x === 'object') {
    Object.values(x).forEach(freeze);
    Object.freeze(x);
} return x; }
exports.TABLEAUS = freeze({
    PD78: {
        name: 'Prince–Dormand 8(7)',
        source: 'Prince & Dormand (1981), RK8(7)13M; GMAT PrinceDormand78',
        order: 8, errOrder: 7, fsal: false,
        c: [0, 1 / 18, 1 / 12, 1 / 8, 5 / 16, 3 / 8, 59 / 400, 93 / 200,
            5490023248 / 9719169821, 13 / 20, 1201146811 / 1299019798, 1, 1],
        a: [
            [],
            [1 / 18],
            [1 / 48, 1 / 16],
            [1 / 32, 0, 3 / 32],
            [5 / 16, 0, -75 / 64, 75 / 64],
            [3 / 80, 0, 0, 3 / 16, 3 / 20],
            [29443841 / 614563906, 0, 0, 77736538 / 692538347, -28693883 / 1125000000,
                23124283 / 1800000000],
            [16016141 / 946692911, 0, 0, 61564180 / 158732637, 22789713 / 633445777,
                545815736 / 2771057229, -180193667 / 1043307555],
            [39632708 / 573591083, 0, 0, -433636366 / 683701615, -421739975 / 2616292301,
                100302831 / 723423059, 790204164 / 839813087, 800635310 / 3783071287],
            [246121993 / 1340847787, 0, 0, -37695042795 / 15268766246, -309121744 / 1061227803,
                -12992083 / 490766935, 6005943493 / 2108947869, 393006217 / 1396673457,
                123872331 / 1001029789],
            [-1028468189 / 846180014, 0, 0, 8478235783 / 508512852, 1311729495 / 1432422823,
                -10304129995 / 1701304382, -48777925059 / 3047939560, 15336726248 / 1032824649,
                -45442868181 / 3398467696, 3065993473 / 597172653],
            [185892177 / 718116043, 0, 0, -3185094517 / 667107341, -477755414 / 1098053517,
                -703635378 / 230739211, 5731566787 / 1027545527, 5232866602 / 850066563,
                -4093664535 / 808688257, 3962137247 / 1805957418, 65686358 / 487910083],
            [403863854 / 491063109, 0, 0, -5068492393 / 434740067, -411421997 / 543043805,
                652783627 / 914296604, 11173962825 / 925320556, -13158990841 / 6184727034,
                3936647629 / 1978049680, -160528059 / 685178525, 248638103 / 1413531060, 0]
        ],
        b: [14005451 / 335480064, 0, 0, 0, 0, -59238493 / 1068277825, 181606767 / 758867731,
            561292985 / 797845732, -1041891430 / 1371343529, 760417239 / 1151165299,
            118820643 / 751138087, -528747749 / 2220607170, 1 / 4],
        bHat: [13451932 / 455176623, 0, 0, 0, 0, -808719846 / 976000145, 1757004468 / 5645159321,
            656045339 / 265891186, -3867574721 / 1518517206, 465885868 / 322736535,
            53011238 / 667516719, 2 / 45, 0]
    },
    RK4: {
        name: 'Runge–Kutta 4 (fixed step)',
        source: 'Classic fourth-order Runge–Kutta; no error estimate, so the step is fixed',
        order: 4, errOrder: null, fsal: false,
        c: [0, 1 / 2, 1 / 2, 1],
        a: [[], [1 / 2], [0, 1 / 2], [0, 0, 1]],
        b: [1 / 6, 1 / 3, 1 / 3, 1 / 6]
    }
});
const weights = Object.fromEntries(Object.entries(exports.TABLEAUS).map(([id, t]) => [id, { c: Float64Array.from(t.c), a: t.a.map(row => Float64Array.from(row)), b: Float64Array.from(t.b), bHat: t.bHat ? Float64Array.from(t.bHat) : null }]));
function rkStep(solver, f, t, y, h) {
    if (!Object.hasOwn(exports.TABLEAUS, solver))
        throw new RangeError('Unknown solver');
    (0, vectors_mjs_1.finite)(t);
    (0, vectors_mjs_1.finite)(h);
    if (!Array.isArray(y) || !y.length || !Array.from(y).every(Number.isFinite))
        throw new TypeError('Finite state required');
    const tab = weights[solver], k = [], n = y.length;
    for (let i = 0; i < tab.c.length; i++) {
        const yi = y.slice(), row = tab.a[i];
        for (let j = 0; j < i; j++) {
            const w = h * row[j];
            if (w !== 0)
                for (let m = 0; m < n; m++)
                    yi[m] += w * k[j][m];
        }
        for (let m = 0; m < n; m++)
            (0, vectors_mjs_1.finite)(yi[m]);
        const ki = f((0, vectors_mjs_1.finite)(t + tab.c[i] * h), yi);
        if (!Array.isArray(ki) || ki.length !== n)
            throw new RangeError('Invalid derivative');
        for (let m = 0; m < n; m++)
            if (!Number.isFinite(ki[m]))
                throw new RangeError('Invalid derivative');
        k.push(ki.slice());
    }
    const next = y.slice(), error = tab.bHat ? Array(n).fill(0) : null;
    for (let i = 0; i < k.length; i++) {
        const w = h * tab.b[i], we = error ? h * (tab.b[i] - tab.bHat[i]) : 0;
        for (let m = 0; m < n; m++) {
            next[m] += w * k[i][m];
            if (error)
                error[m] += we * k[i][m];
        }
    }
    for (let m = 0; m < n; m++) {
        (0, vectors_mjs_1.finite)(next[m]);
        if (error)
            (0, vectors_mjs_1.finite)(error[m]);
    }
    return { y: next, error, stages: k, evals: k.length };
}
function errorRatio(y, next, error, rtol, atol) {
    if (![y, next, error, atol].every(a => Array.isArray(a) && a.length === y.length && Array.from(a).every(Number.isFinite)) || !y.length || !(Number.isFinite(rtol) && rtol > 0) || atol.some(a => a <= 0))
        throw new RangeError("Invalid error scaling");
    return Math.max(...error.map((e, i) => Math.abs(e) / (atol[i] + rtol * Math.max(Math.abs(y[i]), Math.abs(next[i])))));
}
function stepFactor(e) {
    (0, vectors_mjs_1.finite)(e);
    if (e < 0)
        throw new RangeError('Negative error ratio');
    return Math.min(5, Math.max(.2, .9 * Math.pow(Math.max(e, 1e-16), -1 / 8)));
}

},
"propagation/kepler.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stumpff = stumpff;
exports.propagateElliptical = propagateElliptical;
exports.propagateUniversal = propagateUniversal;
exports.propagateKepler = propagateKepler;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const profiles_mjs_1 = require("../foundations/constants/profiles.mjs");
const EPS = Number.EPSILON;
function setup(r, v, dt, mu) {
    (0, profiles_mjs_1.validateMu)(mu);
    (0, vectors_mjs_1.finite)(dt);
    const R = (0, vectors_mjs_1.norm)(r);
    (0, vectors_mjs_1.norm)(v);
    if (!(R > 0))
        throw new RangeError('Zero radius: collision singularity');
    const V = (0, vectors_mjs_1.finite)(Math.sqrt(mu / R)), T = (0, vectors_mjs_1.finite)(R / V), u = (0, vectors_mjs_1.scale)(v, 1 / V), q = (0, vectors_mjs_1.unit)(r);
    if (!(V > 0 && T > 0))
        throw new RangeError('Unrepresentable scaling');
    const A = (0, vectors_mjs_1.finite)(2 - (0, vectors_mjs_1.dot)(u, u)), eta = (0, vectors_mjs_1.dot)(q, u), radial = (0, vectors_mjs_1.norm)((0, vectors_mjs_1.cross)(q, u)) === 0;
    return { R, V, T, A, eta, radial, tau: (0, vectors_mjs_1.finite)(dt / T) };
}
function reducedTime(tau, A) {
    if (A <= 0)
        return tau;
    const period = vectors_mjs_1.TWO_PI / (A * Math.sqrt(A));
    return Number.isFinite(period) ? tau % period : tau;
}
function xMinusSin(x) {
    if (Math.abs(x) > .5)
        return x - Math.sin(x);
    let term = x * x * x / 6, sum = term;
    for (let k = 1; k < 12; k++) {
        term *= -x * x / ((2 * k + 2) * (2 * k + 3));
        sum += term;
    }
    return sum;
}
function stumpff(z) {
    (0, vectors_mjs_1.finite)(z);
    if (Math.abs(z) <= .5) {
        let c = .5, s = 1 / 6, tc = c, ts = s;
        for (let k = 1; k <= 16; k++) {
            tc *= -z / ((2 * k + 1) * (2 * k + 2));
            ts *= -z / ((2 * k + 2) * (2 * k + 3));
            c += tc;
            s += ts;
        }
        return { C: c, S: s };
    }
    const y = Math.sqrt(Math.abs(z));
    if (z > 0)
        return { C: 2 * (Math.sin(y / 2) / y) ** 2, S: xMinusSin(y) / y / y / y };
    return { C: (0, vectors_mjs_1.finite)(2 * (Math.sinh(y / 2) / y) ** 2), S: (0, vectors_mjs_1.finite)((Math.sinh(y) - y) / y / y / y) };
}
function solveRoot(evaluate, lo, hi, guess, scaleF, maxIterations) {
    if (!Number.isSafeInteger(maxIterations) || maxIterations < 1)
        throw new RangeError('Invalid iteration limit');
    if (evaluate(lo)[0] > 0 || evaluate(hi)[0] < 0)
        throw new RangeError('Root not bracketed');
    let x = Math.max(lo, Math.min(hi, guess));
    const history = [];
    for (let k = 0; k < maxIterations; k++) {
        const [F, dF] = evaluate(x);
        (0, vectors_mjs_1.finite)(F);
        (0, vectors_mjs_1.finite)(dF);
        const correction = dF > 0 ? F / dF : Infinity;
        history.push({ x, residual: F, correction });
        if (F === 0 || (Math.abs(F) <= 16 * EPS * scaleF && Math.abs(correction) <= 16 * EPS * Math.max(Math.abs(x), Number.MIN_VALUE)))
            return { x, iterations: k + 1, residual: F, history };
        if (F < 0)
            lo = x;
        else
            hi = x;
        const trial = x - correction;
        const next = trial > lo && trial < hi ? trial : lo + (hi - lo) / 2;
        if (next === x)
            throw new RangeError('Kepler root stagnated before convergence');
        x = next;
    }
    throw new RangeError('Kepler root iteration limit');
}
function radialAge(A) {
    if (Math.abs(A) < .01) {
        let term = 1, sum = 2 / 3;
        for (let k = 1; k <= 16; k++) {
            term *= A / 2 * (2 * k - 1) / (2 * k);
            sum += term / (k + 1.5);
        }
        return sum / Math.SQRT2;
    }
    if (A > 0) {
        const E = 2 * Math.asin(Math.sqrt(Math.min(1, A / 2)));
        return xMinusSin(E) / (A * Math.sqrt(A));
    }
    const B = -A, H = 2 * Math.asinh(Math.sqrt(B / 2));
    return (Math.sinh(H) - H) / (B * Math.sqrt(B));
}
function guardRadial(A, eta, tau) {
    const age = radialAge(A), toward = eta * tau < 0;
    const limit = toward ? age : A > 0 ? vectors_mjs_1.TWO_PI / (A * Math.sqrt(A)) - age : Infinity;
    if (Math.abs(tau) >= limit * (1 - 32 * EPS))
        throw new RangeError('Radial propagation reaches collision');
}
function propagateElliptical(r0, v0, dt, mu, { maxIterations = 128 } = {}) {
    const { R, V, T, A, eta, radial, tau } = setup(r0, v0, dt, mu);
    if (!(A > 0) || radial)
        throw new RangeError('Elliptical method requires a bound nonradial orbit');
    if (A < 1e-4)
        return propagateUniversal(r0, v0, dt, mu, { maxIterations });
    const t = reducedTime(tau, A), n = A * Math.sqrt(A), M = n * t;
    if (t === 0)
        return { r: r0.slice(), v: v0.slice(), method: 'elliptical', iterations: 0, residual: 0, history: [] };
    const c = 1 - A, s = eta * Math.sqrt(A);
    const evaluate = x => { const omc = 2 * Math.sin(x / 2) ** 2; return [xMinusSin(x) + A * Math.sin(x) + s * omc - M, A + c * omc + s * Math.sin(x)]; };
    const root = solveRoot(evaluate, M - 2, M + 2, M, Math.abs(M), maxIterations), x = root.x, omc = 2 * Math.sin(x / 2) ** 2;
    const f = 1 - omc / A, g = T * (t - xMinusSin(x) / n);
    const r = (0, vectors_mjs_1.add)((0, vectors_mjs_1.scale)(r0, f), (0, vectors_mjs_1.scale)(v0, g)), rho = (0, vectors_mjs_1.norm)(r) / R;
    if (!(rho > 0))
        throw new RangeError('Collision singularity');
    const fd = -Math.sin(x) / (T * Math.sqrt(A) * rho), gd = 1 - omc / (A * rho);
    const v = (0, vectors_mjs_1.add)((0, vectors_mjs_1.scale)(r0, fd), (0, vectors_mjs_1.scale)(v0, gd));
    return { r, v, method: 'elliptical', ...root, coefficients: { f, g, fd, gd }, reducedDt: t * T };
}
function propagateUniversal(r0, v0, dt, mu, { maxIterations = 128 } = {}) {
    const { R, T, A, eta, radial, tau } = setup(r0, v0, dt, mu);
    if (radial && tau !== 0)
        guardRadial(A, eta, tau);
    const t = radial ? tau : reducedTime(tau, A);
    if (t === 0)
        return { r: r0.slice(), v: v0.slice(), method: 'universal', iterations: 0, residual: 0, history: [] };
    const sign = Math.sign(t), target = Math.abs(t);
    const evaluate = y => {
        const x = sign * y, z = A * x * x, { C, S } = stumpff(z);
        return [sign * (x + eta * x * x * C + (1 - A) * x * x * x * S) - target,
            1 + eta * x * (1 - z * S) + (1 - A) * x * x * C];
    };
    let cap = Infinity;
    if (radial && A > 0) {
        const E = 2 * Math.asin(Math.sqrt(Math.min(1, A / 2)));
        cap = (eta * sign >= 0 ? vectors_mjs_1.TWO_PI - E : E) / Math.sqrt(A);
    }
    else if (radial && eta * sign < 0)
        cap = A < 0 ? 2 * Math.asinh(Math.sqrt(-A / 2)) / Math.sqrt(-A) : Math.SQRT2;
    let hi = Math.min(target, 1, cap);
    for (let k = 0; evaluate(hi)[0] < 0; k++) {
        if (k >= 1024 || hi === cap)
            throw new RangeError('Universal bracket limit');
        hi = Math.min(2 * hi, cap);
        (0, vectors_mjs_1.finite)(hi);
    }
    const root = solveRoot(evaluate, 0, hi, Math.min(target, hi), target, maxIterations), x = sign * root.x, z = A * x * x, { C, S } = stumpff(z);
    const f = 1 - x * x * C, g = T * (t - x * x * x * S);
    const r = (0, vectors_mjs_1.add)((0, vectors_mjs_1.scale)(r0, f), (0, vectors_mjs_1.scale)(v0, g)), rho = (0, vectors_mjs_1.norm)(r) / R;
    if (!(rho > 0))
        throw new RangeError('Collision singularity');
    const fd = x * (z * S - 1) / (T * rho), gd = 1 - x * x * C / rho;
    const v = (0, vectors_mjs_1.add)((0, vectors_mjs_1.scale)(r0, fd), (0, vectors_mjs_1.scale)(v0, gd));
    return { r, v, method: 'universal', ...root, x, coefficients: { f, g, fd, gd }, reducedDt: t * T };
}
function propagateKepler(r, v, dt, mu, options = {}) {
    const { A, radial } = setup(r, v, dt, mu);
    return A >= 1e-4 && !radial ? propagateElliptical(r, v, dt, mu, options) : propagateUniversal(r, v, dt, mu, options);
}

},
"propagation/propagate.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.trajectorySampleStep = trajectorySampleStep;
exports.sampleBracket = sampleBracket;
exports.createPropagationService = createPropagationService;
exports.propagateState = propagateState;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const profiles_mjs_1 = require("../foundations/constants/profiles.mjs");
const time_mjs_1 = require("../time/time.mjs");
const elements_mjs_1 = require("../orbital-elements/elements.mjs");
const numerics_mjs_1 = require("../foundations/numerics.mjs");
const kepler_mjs_1 = require("./kepler.mjs");
const cowell_mjs_1 = require("./cowell.mjs");
const forces_mjs_1 = require("./forces.mjs");
const METHODS = ['auto', 'kepler', 'elliptical', 'universal', 'cowell'];
const KEPLER = { kepler: kepler_mjs_1.propagateKepler, elliptical: kepler_mjs_1.propagateElliptical, universal: kepler_mjs_1.propagateUniversal };
const copyNode = n => ({ t: n.t, r: n.r.slice(), v: n.v.slice(), a: n.a.slice(), formulation: n.formulation });
function trajectorySampleStep(r, v, mu, samplesPerOrbit = 192, maxSampleStep = Infinity) {
    if (!Number.isSafeInteger(samplesPerOrbit) || samplesPerOrbit < 16 || !(typeof maxSampleStep === 'number' && maxSampleStep > 0))
        throw new RangeError('Invalid sampling controls');
    const h = Math.min(maxSampleStep, 2 * Math.PI * (0, cowell_mjs_1.dynamicalTime)(r, v, mu) / samplesPerOrbit);
    if (!(Number.isFinite(h) && h > 0))
        throw new RangeError('Unrepresentable sample interval');
    return h;
}
function sampleBracket(nodes, t, direction) {
    (0, vectors_mjs_1.finite)(t);
    if (![1, -1].includes(direction) || !nodes.length)
        throw new RangeError('Invalid sample list');
    const x = direction * t;
    if (x < direction * nodes[0].t || x > direction * nodes.at(-1).t)
        throw new RangeError('Time outside sample list');
    let lo = 0, hi = nodes.length - 1;
    while (hi - lo > 1) {
        const mid = lo + Math.floor((hi - lo) / 2);
        if (direction * nodes[mid].t <= x)
            lo = mid;
        else
            hi = mid;
    }
    if (nodes[lo].t === t)
        return [lo, lo];
    if (nodes[hi].t === t)
        return [hi, hi];
    return [lo, hi];
}
function createPropagationService(initial, options = {}) {
    const { r, v, t = 0 } = initial;
    (0, vectors_mjs_1.vector3)(r);
    (0, vectors_mjs_1.vector3)(v);
    (0, vectors_mjs_1.finite)(t);
    const mu = (0, profiles_mjs_1.validateMu)(options.mu);
    const { method = 'auto', solver = 'PD78', epoch, forces = {}, spacecraft = {}, earth, dut1 = 0, rtol = 1e-12, atolPosition = 1e-12, atolVelocity = 1e-12, stepsPerOrbit = 1000, maxStep = Infinity, maxSteps = 1000000, maxIterations = 128, minRadius = 0, samplesPerOrbit = 192, maxSampleStep = Infinity, maxNodes = 20000, surfaceTolerance = 1e-6 } = options;
    if (!METHODS.includes(method) || !['RK4', 'PD78'].includes(solver))
        throw new RangeError('Invalid propagation method or solver');
    if (!Number.isSafeInteger(maxNodes) || maxNodes < 2 || !Number.isSafeInteger(maxIterations) || maxIterations < 1 || !Number.isFinite(minRadius) || minRadius < 0 || !Number.isFinite(surfaceTolerance) || surfaceTolerance <= 0)
        throw new RangeError('Invalid service controls');
    if (options.onStep !== undefined)
        throw new TypeError('Callbacks are not supported by the cached service; use propagateCowell directly');
    const base = (0, time_mjs_1.epochMilliseconds)(epoch), forceSnapshot = { ...forces }, scSnapshot = { ...spacecraft }, earthSnapshot = earth && { ...earth };
    const selected = method === 'auto' ? (Object.values(forceSnapshot).some(Boolean) ? 'cowell' : 'kepler') : method;
    if (selected !== 'cowell' && Object.values(forceSnapshot).some(Boolean))
        throw new RangeError('Kepler cannot include perturbations');
    const physics = { mu, earth: earthSnapshot, forces: forceSnapshot, spacecraft: scSnapshot, dut1 };
    const accel = (0, forces_mjs_1.createAcceleration)(physics), cowellOptions = { ...physics, solver, rtol, atolPosition, atolVelocity, stepsPerOrbit, maxStep, maxSteps, minRadius };
    const atEpoch = tt => (0, vectors_mjs_1.finite)(base + 1000 * tt, 'state epoch milliseconds');
    const node = (tt, rr, vv, formulation = null) => ({ t: tt, r: rr.slice(), v: vv.slice(), a: accel(rr, vv, atEpoch(tt)), formulation });
    if (!((0, vectors_mjs_1.norm)(r) > minRadius))
        throw new RangeError('Initial state at or below minimum radius');
    const first = node(t, r, v);
    trajectorySampleStep(r, v, mu, samplesPerOrbit, maxSampleStep);
    if (selected === 'cowell')
        (0, cowell_mjs_1.propagateCowell)(r, v, 0, { ...cowellOptions, epoch: atEpoch(t) });
    const forward = [first], backward = [first];
    let integrations = 0, interpolations = 0;
    let guarded = false, speedBound = Infinity;
    if (selected !== 'cowell' && minRadius > 0) {
        const inv = (0, elements_mjs_1.orbitalInvariants)(r, v, mu);
        const rp = inv.p / (1 + inv.e);
        guarded = inv.planeUnresolved || rp <= minRadius * (1 + 1e-10);
        speedBound = Math.hypot((0, vectors_mjs_1.norm)(v), Math.sqrt(2 * (mu / minRadius)));
        if (!Number.isFinite(speedBound))
            throw new RangeError('Unrepresentable surface guard speed');
    }
    function result(n, requestedT, source, stop = null, polynomialAcceleration = null) {
        return { ...copyNode(n), requestedT, epochMs: atEpoch(n.t), status: stop ? 'stopped' : 'ok', stop,
            method: selected, solver: selected === 'cowell' ? solver : null, source,
            polynomialAcceleration: polynomialAcceleration && polynomialAcceleration.slice() };
    }
    function stopped(n, requestedT, code, message) { return result(n, requestedT, 'last-valid', { code, message }); }
    function advance(n, target) {
        const dt = (0, vectors_mjs_1.finite)(target - n.t, 'propagation interval');
        let last = n;
        try {
            integrations++;
            const s = selected === 'cowell' ? (0, cowell_mjs_1.propagateCowell)(n.r, n.v, dt, { ...cowellOptions, epoch: atEpoch(n.t), onStep: x => {
                    if (x.accepted)
                        last = node(x.t === dt ? target : n.t + x.t, x.trial.slice(0, 3), x.trial.slice(3));
                } }) : KEPLER[selected](n.r, n.v, dt, mu, { maxIterations });
            if (!((0, vectors_mjs_1.norm)(s.r) > minRadius))
                return { last, code: 'minimum-radius', message: 'Endpoint at or below minimum radius' };
            return { last: node(target, s.r, s.v, s.method ?? null) };
        }
        catch (err) {
            if (!(err instanceof RangeError))
                throw err;
            return { last, code: /minimum radius/i.test(err.message) ? 'minimum-radius' : 'propagation-failure', message: err.message };
        }
    }
    function direct(target) {
        if (target === first.t)
            return result(first, target, 'initial');
        const x = advance(first, target);
        return x.code ? stopped(x.last, target, x.code, x.message) : result(x.last, target, 'direct');
    }
    function cached(target) {
        if (target === first.t)
            return result(first, target, 'initial');
        const dir = target > first.t ? 1 : -1, list = dir === 1 ? forward : backward;
        while (dir * (target - list.at(-1).t) > 0) {
            const n = list.at(-1);
            if (list.length >= maxNodes)
                return stopped(n, target, 'sample-budget', 'Directional sample budget exhausted');
            let h = trajectorySampleStep(n.r, n.v, mu, samplesPerOrbit, maxSampleStep);
            if (guarded) {
                const clearance = (0, vectors_mjs_1.norm)(n.r) - minRadius;
                if (clearance <= surfaceTolerance)
                    return stopped(n, target, 'surface-proximity', 'Conservative Kepler surface clearance tolerance reached; not an exact event time');
                h = Math.min(h, clearance / (2 * speedBound));
            }
            const next = n.t + dir * h;
            if (!Number.isFinite(next) || next === n.t)
                return stopped(n, target, 'time-resolution', 'Sample time cannot advance');
            const inside = dir * (next - target) > 0;
            const x = advance(n, guarded && inside ? target : next);
            if (x.code) {
                if (inside && !guarded) {
                    const y = advance(n, target);
                    return y.code ? stopped(y.last, target, y.code, y.message) : result(y.last, target, 'direct-fallback');
                }
                return stopped(x.last, target, x.code, x.message);
            }
            if (guarded && inside)
                return result(x.last, target, 'guarded-direct');
            list.push(x.last);
        }
        const [i, j] = sampleBracket(list, target, dir);
        if (i === j)
            return result(list[i], target, 'sample-node');
        if (guarded) {
            const x = advance(list[i], target);
            return x.code ? stopped(x.last, target, x.code, x.message) : result(x.last, target, 'guarded-direct');
        }
        let p;
        try {
            p = (0, numerics_mjs_1.quinticHermite)(list[i], list[j], target);
            interpolations++;
        }
        catch (err) {
            if (!(err instanceof RangeError))
                throw err;
            const x = advance(list[i], target);
            return x.code ? stopped(x.last, target, x.code, x.message) : result(x.last, target, 'direct-fallback');
        }
        if (!((0, vectors_mjs_1.norm)(p.r) > minRadius)) {
            const x = advance(list[i], target);
            return x.code ? stopped(x.last, target, x.code, x.message) : result(x.last, target, 'direct-fallback');
        }
        try {
            return result(node(target, p.r, p.v), target, 'interpolated', null, p.a);
        }
        catch (err) {
            if (!(err instanceof RangeError))
                throw err;
            return stopped(list[i], target, 'propagation-failure', err.message);
        }
    }
    function stateAt(target, { sampled = true } = {}) {
        (0, vectors_mjs_1.finite)(target, 'requested time');
        atEpoch(target);
        if (typeof sampled !== 'boolean')
            throw new TypeError('sampled must be boolean');
        return guarded || (sampled && selected === 'cowell') ? cached(target) : direct(target);
    }
    return Object.freeze({ stateAt, trajectory: (times, query) => Array.from(times, tt => stateAt(tt, query)),
        cacheInfo: () => ({ forwardNodes: forward.length, backwardNodes: backward.length, integrations, interpolations }),
        clearCache: () => { forward.splice(1); backward.splice(1); integrations = interpolations = 0; }, method: selected });
}
function propagateState(initial, t, options) { return createPropagationService(initial, options).stateAt(t, { sampled: false }); }

},
"propulsion/propulsion.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rocketDeltaV = rocketDeltaV;
exports.impulsePropellant = impulsePropellant;
exports.constantThrustEstimate = constantThrustEstimate;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
function positive(x, name) { (0, vectors_mjs_1.finite)(x, name); if (!(x > 0))
    throw new RangeError(`${name} must be positive`); return x; }
function rocketDeltaV(m0, mf, isp, g0) {
    positive(m0, 'initial mass');
    positive(mf, 'final mass');
    positive(isp, 'specific impulse');
    positive(g0, 'reference gravity');
    if (mf > m0)
        throw new RangeError('Final mass exceeds initial mass');
    return (0, vectors_mjs_1.finite)(isp * g0 / 1000 * ((mf > m0 / 2 ? Math.log1p((m0 - mf) / mf) : Math.log(m0) - Math.log(mf))));
}
function impulsePropellant(m0, dv, isp, g0, dryMass) {
    positive(m0, 'initial mass');
    positive(isp, 'specific impulse');
    positive(g0, 'reference gravity');
    positive(dryMass, 'dry mass');
    (0, vectors_mjs_1.finite)(dv);
    if (dv < 0 || dryMass > m0)
        throw new RangeError('Invalid impulse or mass budget');
    const q = (0, vectors_mjs_1.finite)(1000 * dv / (isp * g0)), used = (0, vectors_mjs_1.finite)(-m0 * Math.expm1(-q)), mf = m0 * Math.exp(-q);
    const feasible = dv <= rocketDeltaV(m0, dryMass, isp, g0);
    return { feasible, used, finalMass: mf, remainingPropellant: mf - dryMass };
}
function constantThrustEstimate(m0, mf, isp, g0, thrust) {
    rocketDeltaV(m0, mf, isp, g0);
    positive(thrust, 'thrust');
    const flow = (0, vectors_mjs_1.finite)(thrust / (isp * g0));
    return { massFlow: flow, duration: (0, vectors_mjs_1.finite)((m0 - mf) / flow), initialAcceleration: (0, vectors_mjs_1.finite)(thrust / m0 / 1000), finalAcceleration: (0, vectors_mjs_1.finite)(thrust / mf / 1000) };
}

},
"relative-motion/cw.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.relativeState6 = relativeState6;
exports.validateMeanMotion = validateMeanMotion;
exports.circularMeanMotion = circularMeanMotion;
exports.cwDerivative = cwDerivative;
exports.cwStm = cwStm;
exports.cwPropagate = cwPropagate;
exports.cwTransferVelocity = cwTransferVelocity;
exports.applyRelativeBurn = applyRelativeBurn;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const profiles_mjs_1 = require("../foundations/constants/profiles.mjs");
function relativeState6(state) {
    if (!Array.isArray(state) || state.length !== 6)
        throw new TypeError('Expected six relative state components');
    Array.from(state).forEach(x => (0, vectors_mjs_1.finite)(x));
    return state;
}
function validateMeanMotion(n) { (0, vectors_mjs_1.finite)(n); if (!(n > 0))
    throw new RangeError('CW requires positive circular mean motion'); return n; }
function circularMeanMotion(a, mu) {
    (0, profiles_mjs_1.validateMu)(mu);
    (0, vectors_mjs_1.finite)(a);
    if (!(a > 0))
        throw new RangeError('CW requires positive reference radius');
    return validateMeanMotion(Math.sqrt(mu / a) / a);
}
function cwDerivative(state, n) {
    relativeState6(state);
    validateMeanMotion(n);
    const [x, y, z, u, v, w] = state;
    return [u, v, w, 3 * n * n * x + 2 * n * v, -2 * n * u, -n * n * z].map(x => (0, vectors_mjs_1.finite)(x));
}
function cwStm(n, t) {
    validateMeanMotion(n);
    (0, vectors_mjs_1.finite)(t);
    const q = (0, vectors_mjs_1.finite)(n * t), s = Math.sin(q), c = Math.cos(q), d = 2 * Math.sin(q / 2) ** 2;
    const smq = Math.abs(q) < 0.01 ? q ** 3 * (-1 / 6 + q * q * (1 / 120 - q * q / 5040)) : s - q;
    const rr = [[1 + 3 * d, 0, 0], [6 * smq, 1, 0], [0, 0, c]];
    const rv = [[s / n, 2 * d / n, 0], [-2 * d / n, (q + 4 * smq) / n, 0], [0, 0, s / n]];
    const vr = [[3 * n * s, 0, 0], [-6 * n * d, 0, 0], [0, 0, -n * s]];
    const vv = [[c, 2 * s, 0], [-2 * s, 1 - 4 * d, 0], [0, 0, c]];
    for (const m of [rr, rv, vr, vv])
        for (const row of m)
            row.forEach(x => (0, vectors_mjs_1.finite)(x));
    return { rr, rv, vr, vv };
}
function cwPropagate(state, n, t) {
    relativeState6(state);
    const { rr, rv, vr, vv } = cwStm(n, t), r = state.slice(0, 3), v = state.slice(3);
    return [...(0, vectors_mjs_1.add)((0, vectors_mjs_1.matVec)(rr, r), (0, vectors_mjs_1.matVec)(rv, v)), ...(0, vectors_mjs_1.add)((0, vectors_mjs_1.matVec)(vr, r), (0, vectors_mjs_1.matVec)(vv, v))];
}
function cwTransferVelocity(r0, r1, n, t, { singularTol = 1e-10, positionTol = 1e-9 } = {}) {
    (0, vectors_mjs_1.vector3)(r0);
    (0, vectors_mjs_1.vector3)(r1);
    (0, vectors_mjs_1.finite)(singularTol);
    (0, vectors_mjs_1.finite)(positionTol);
    if (!(singularTol > 0 && singularTol < 1 && positionTol >= 0))
        throw new RangeError('Invalid targeting tolerances');
    const { rr, rv } = cwStm(n, t);
    const b = (0, vectors_mjs_1.subtract)(r1, (0, vectors_mjs_1.matVec)(rr, r0)), a = rv[0][0] * n, c = rv[1][0] * n, d = rv[1][1] * n, g = rv[0][1] * n;
    const m = Math.max(Math.abs(a), Math.abs(c), Math.abs(d), Math.abs(g));
    const det = m === 0 ? 0 : (a / m) * (d / m) - (g / m) * (c / m);
    if (Math.abs(det) <= singularTol)
        return { status: 'singular-in-plane', v: null };
    const u = (0, vectors_mjs_1.finite)(n * ((d / m) * b[0] - (g / m) * b[1]) / det / m), v = (0, vectors_mjs_1.finite)(n * ((a / m) * b[1] - (c / m) * b[0]) / det / m);
    const sz = rv[2][2] * n;
    if (Math.abs(sz) <= singularTol) {
        if (Math.abs(b[2]) > positionTol)
            return { status: 'unreachable-cross-track', v: null };
        return { status: 'nonunique-cross-track', v: [u, v, 0] };
    }
    return { status: 'unique', v: [u, v, (0, vectors_mjs_1.finite)(n * b[2] / sz)] };
}
function applyRelativeBurn(state, dv) {
    relativeState6(state);
    (0, vectors_mjs_1.vector3)(dv);
    return [...state.slice(0, 3), ...(0, vectors_mjs_1.add)(state.slice(3), dv)];
}

},
"relative-motion/exact.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.curvilinearFromRect = curvilinearFromRect;
exports.rectFromCurvilinear = rectFromCurvilinear;
exports.relativeAt = relativeAt;
exports.chaseInitialFromRelative = chaseInitialFromRelative;
exports.createRelativeMotionService = createRelativeMotionService;
exports.createCwMotionService = createCwMotionService;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const frames_mjs_1 = require("../frames/frames.mjs");
const propagate_mjs_1 = require("../propagation/propagate.mjs");
const cw_mjs_1 = require("./cw.mjs");
const elements_mjs_1 = require("../orbital-elements/elements.mjs");
function radius(rt, rtDot) { (0, vectors_mjs_1.finite)(rt); (0, vectors_mjs_1.finite)(rtDot); if (!(rt > 0))
    throw new RangeError('Positive target radius required'); }
function curvilinearFromRect(state, rt, rtDot) {
    (0, cw_mjs_1.relativeState6)(state);
    radius(rt, rtDot);
    const [x, y, z, u, v, w] = state;
    const p = [rt + x, y, z], pd = [rtDot + u, v, w], P = (0, vectors_mjs_1.norm)(p), H = Math.hypot(p[0], p[1]);
    if (!(P > 0) || H / P <= 32 * Number.EPSILON)
        throw new RangeError('Curvilinear longitude undefined at pole or origin');
    const theta = Math.atan2(p[1], p[0]), phi = Math.atan2(p[2], H), Pdot = (0, vectors_mjs_1.dot)(p.map(x => x / P), pd);
    const Hdot = p[0] / H * pd[0] + p[1] / H * pd[1];
    const thetaDot = (p[0] / H * pd[1] - p[1] / H * pd[0]) / H, phiDot = (H / P * pd[2] - p[2] / P * Hdot) / P;
    return [P - rt, rt * theta, rt * phi, Pdot - rtDot, rtDot * theta + rt * thetaDot, rtDot * phi + rt * phiDot].map(x => (0, vectors_mjs_1.finite)(x));
}
function rectFromCurvilinear(state, rt, rtDot) {
    (0, cw_mjs_1.relativeState6)(state);
    radius(rt, rtDot);
    const [x, y, z, u, v, w] = state;
    const P = rt + x, theta = y / rt, phi = z / rt, Pdot = rtDot + u;
    if (!(P > 0) || Math.abs(phi) >= Math.PI / 2 || Math.cos(phi) <= 32 * Number.EPSILON || Math.abs(theta) > Math.PI + 8 * Number.EPSILON)
        throw new RangeError('Outside nonsingular principal curvilinear chart');
    const thetaDot = (v - rtDot * theta) / rt, phiDot = (w - rtDot * phi) / rt;
    const ct = Math.cos(theta), st = Math.sin(theta), cp = Math.cos(phi), sp = Math.sin(phi);
    const e = [cp * ct, cp * st, sp], et = [-cp * st, cp * ct, 0], ep = [-sp * ct, -sp * st, cp];
    const p = e.map(x => P * x), pd = e.map((x, k) => Pdot * x + P * (et[k] * thetaDot + ep[k] * phiDot));
    return [p[0] - rt, p[1], p[2], pd[0] - rtDot, pd[1], pd[2]].map(x => (0, vectors_mjs_1.finite)(x));
}
function synchronized(a, b) {
    if (a.status !== 'ok' || b.status !== 'ok')
        return false;
    return a.t === b.t && a.epochMs === b.epochMs;
}
function relativeAt(targetService, chaseService, t, { axes = 'rectilinear', sampled = false } = {}) {
    if (!['rectilinear', 'curvilinear'].includes(axes))
        throw new RangeError('Invalid relative coordinate type');
    const T = targetService.stateAt(t, { sampled }), C = chaseService.stateAt(t, { sampled });
    if (!synchronized(T, C) || T.t !== t)
        return { status: 'unavailable', target: T, chase: C, rho: null, rhoDot: null, rect: null, range: null };
    const rel = (0, frames_mjs_1.relativeRic)(T, C), rect = [...rel.r, ...rel.v], rt = (0, vectors_mjs_1.norm)(T.r), rtDot = (0, vectors_mjs_1.dot)(T.r.map(x => x / rt), T.v);
    const shown = axes === 'curvilinear' ? curvilinearFromRect(rect, rt, rtDot) : rect;
    return { status: 'ok', t, epochMs: T.epochMs, target: T, chase: C, axes, rho: shown.slice(0, 3), rhoDot: shown.slice(3), rect: rect.slice(), range: (0, vectors_mjs_1.norm)((0, vectors_mjs_1.subtract)(C.r, T.r)), basis: (0, frames_mjs_1.ricFrame)(T.r, T.v, T.a) };
}
function chaseInitialFromRelative(target, state, axes = 'rectilinear') {
    (0, cw_mjs_1.relativeState6)(state);
    if (!['rectilinear', 'curvilinear'].includes(axes))
        throw new RangeError('Invalid relative coordinate type');
    if (target.status !== undefined && target.status !== 'ok')
        throw new RangeError('Target state unavailable');
    const rt = (0, vectors_mjs_1.norm)(target.r), rd = (0, vectors_mjs_1.dot)(target.r.map(x => x / rt), target.v);
    const rect = axes === 'curvilinear' ? rectFromCurvilinear(state, rt, rd) : state;
    return { ...(0, frames_mjs_1.chaseFromRic)(target, rect.slice(0, 3), rect.slice(3)), t: (0, vectors_mjs_1.finite)(target.t ?? 0) };
}
function createRelativeMotionService(targetInitial, chaseInitial, targetOptions, chaseOptions = targetOptions) {
    const target = (0, propagate_mjs_1.createPropagationService)(targetInitial, targetOptions), chase = (0, propagate_mjs_1.createPropagationService)(chaseInitial, chaseOptions);
    return Object.freeze({ stateAt: (t, q) => relativeAt(target, chase, t, q), trajectory: (times, q) => Array.from(times, t => relativeAt(target, chase, t, q)) });
}
function createCwMotionService(targetInitial, initialRelative, { mu, epoch, circularTolerance = 1e-10, forces = {}, minRadius = 0 } = {}) {
    (0, cw_mjs_1.relativeState6)(initialRelative);
    (0, vectors_mjs_1.finite)(circularTolerance);
    if (circularTolerance < 0 || circularTolerance > 1e-6 || Object.values(forces).some(Boolean))
        throw new RangeError('CW requires unperturbed circular reference');
    const inv = (0, elements_mjs_1.orbitalInvariants)(targetInitial.r, targetInitial.v, mu);
    if (inv.planeUnresolved || inv.energyKind !== 'elliptical' || inv.e > circularTolerance)
        throw new RangeError('CW requires unperturbed circular reference');
    const t0 = (0, vectors_mjs_1.finite)(targetInitial.t ?? 0), n = (0, cw_mjs_1.circularMeanMotion)(inv.a, mu), s0 = initialRelative.slice();
    const target = (0, propagate_mjs_1.createPropagationService)(targetInitial, { mu, epoch, method: 'kepler', minRadius });
    function stateAt(t) {
        const T = target.stateAt(t);
        if (T.status !== 'ok')
            return { status: 'unavailable', target: T, rho: null, rhoDot: null, chase: null };
        const s = (0, cw_mjs_1.cwPropagate)(s0, n, t - t0), chase = (0, frames_mjs_1.chaseFromRic)(T, s.slice(0, 3), s.slice(3));
        return { status: 'ok', t, epochMs: T.epochMs, target: T, chase: { ...chase, t, epochMs: T.epochMs }, rho: s.slice(0, 3), rhoDot: s.slice(3), range: (0, vectors_mjs_1.norm)(s.slice(0, 3)), model: 'cw' };
    }
    return Object.freeze({ n, stateAt, trajectory: times => Array.from(times, stateAt) });
}

},
"relative-motion/maneuvers.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.planCwLeg = planCwLeg;
exports.planCwWaypoints = planCwWaypoints;
exports.planRmoeImpulse = planRmoeImpulse;
exports.periodicCwWaypoints = periodicCwWaypoints;
exports.forcedCwCircle = forcedCwCircle;
exports.teardropCwHold = teardropCwHold;
exports.executeRelativeManeuvers = executeRelativeManeuvers;
exports.axisDeltaV = axisDeltaV;
exports.applyAxisBurn = applyAxisBurn;
exports.planBurnAtTime = planBurnAtTime;
exports.planBurnAtPhase = planBurnAtPhase;
exports.planNmcChange = planNmcChange;
exports.planRBarHop = planRBarHop;
exports.planVBarHop = planVBarHop;
exports.previewRelativeImpulse = previewRelativeImpulse;
exports.planNmcChangeAtTime = planNmcChangeAtTime;
exports.planNmcChangeAtPhase = planNmcChangeAtPhase;
exports.planNmcDelta = planNmcDelta;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const cw_mjs_1 = require("./cw.mjs");
const rmoe_mjs_1 = require("./rmoe.mjs");
const propagate_mjs_1 = require("../propagation/propagate.mjs");
const maneuvers_mjs_1 = require("../maneuvers/maneuvers.mjs");
const frames_mjs_1 = require("../frames/frames.mjs");
function duration(t) { (0, vectors_mjs_1.finite)(t); if (!(t > 0))
    throw new RangeError('Positive coast duration required'); return t; }
function planCwLeg(state, destination, n, t, { arrivalVelocity = null, positionTolerance = 1e-8, singularTol = 1e-10 } = {}) {
    (0, cw_mjs_1.relativeState6)(state);
    (0, vectors_mjs_1.vector3)(destination);
    duration(t);
    (0, cw_mjs_1.validateMeanMotion)(n);
    (0, vectors_mjs_1.finite)(positionTolerance);
    if (positionTolerance < 0)
        throw new RangeError('Invalid tolerance');
    if (arrivalVelocity !== null)
        (0, vectors_mjs_1.vector3)(arrivalVelocity);
    const sol = (0, cw_mjs_1.cwTransferVelocity)(state.slice(0, 3), destination, n, t, { singularTol, positionTol: positionTolerance });
    if (sol.status !== 'unique')
        return { status: sol.status };
    const departureDv = (0, vectors_mjs_1.subtract)(sol.v, state.slice(3)), depart = (0, cw_mjs_1.applyRelativeBurn)(state, departureDv), arrive = (0, cw_mjs_1.cwPropagate)(depart, n, t);
    const error = (0, vectors_mjs_1.norm)((0, vectors_mjs_1.subtract)(arrive.slice(0, 3), destination));
    if (error > positionTolerance)
        return { status: 'endpoint-residual', error };
    const arrivalDv = arrivalVelocity === null ? [0, 0, 0] : (0, vectors_mjs_1.subtract)(arrivalVelocity, arrive.slice(3)), after = (0, cw_mjs_1.applyRelativeBurn)(arrive, arrivalDv);
    return { status: 'planned', depart, arrive, after, departureDv, arrivalDv, error, totalDv: (0, vectors_mjs_1.norm)(departureDv) + (0, vectors_mjs_1.norm)(arrivalDv), time: t };
}
function planCwWaypoints(initial, waypoints, n, { arrivalVelocity = null, ...options } = {}) {
    (0, cw_mjs_1.relativeState6)(initial);
    (0, cw_mjs_1.validateMeanMotion)(n);
    if (!Array.isArray(waypoints) || !waypoints.length)
        throw new RangeError('Waypoints required');
    let state = initial.slice(), time = 0, totalDv = 0;
    const legs = [], burns = [];
    for (let i = 0; i < waypoints.length; i++) {
        const w = waypoints[i], leg = planCwLeg(state, w.r, n, w.dt, { ...options, arrivalVelocity: i === waypoints.length - 1 ? arrivalVelocity : null });
        if (leg.status !== 'planned')
            return { status: leg.status, failedLeg: i, state, time, totalDv, legs, burns };
        burns.push({ t: time, dv: leg.departureDv });
        time = (0, vectors_mjs_1.finite)(time + w.dt);
        state = leg.after;
        totalDv = (0, vectors_mjs_1.finite)(totalDv + leg.totalDv);
        legs.push(leg);
        if (i === waypoints.length - 1 && arrivalVelocity !== null)
            burns.push({ t: time, dv: leg.arrivalDv });
    }
    return { status: 'planned', state, time, totalDv, legs, burns };
}
function planRmoeImpulse(state, desired, n, { positionTolerance = 1e-9 } = {}) {
    (0, cw_mjs_1.relativeState6)(state);
    (0, vectors_mjs_1.finite)(positionTolerance);
    if (positionTolerance < 0)
        throw new RangeError('Invalid tolerance');
    const wanted = (0, rmoe_mjs_1.stateFromRmoe)(desired, n);
    if ((0, vectors_mjs_1.norm)((0, vectors_mjs_1.subtract)(state.slice(0, 3), wanted.slice(0, 3))) > positionTolerance)
        return { status: 'position-mismatch' };
    const dv = (0, vectors_mjs_1.subtract)(wanted.slice(3), state.slice(3)), after = (0, cw_mjs_1.applyRelativeBurn)(state, dv);
    return { status: 'planned', dv, after, rmoe: (0, rmoe_mjs_1.rmoeFromState)(after, n) };
}
function periodicCwWaypoints(points, durations, n, options = {}) {
    (0, cw_mjs_1.validateMeanMotion)(n);
    if (options.arrivalVelocity != null)
        throw new RangeError("Periodic path determines its own arrival velocity");
    if (!Array.isArray(points) || !points.length || points.length !== durations.length)
        throw new RangeError('Invalid periodic path');
    const last = points.length - 1, entry = planCwLeg([...points[last], 0, 0, 0], points[0], n, durations[last], options);
    if (entry.status !== 'planned')
        return entry;
    const w = points.map((_, i) => ({ r: points[(i + 1) % points.length], dt: durations[i] }));
    const plan = planCwWaypoints(entry.arrive, w, n, options);
    if (plan.status === 'planned')
        plan.closureError = (0, vectors_mjs_1.norm)((0, vectors_mjs_1.subtract)(plan.state.slice(3), entry.arrive.slice(3)));
    return plan;
}
function forcedCwCircle(radius, count, lapTime, n, options = {}) {
    duration(radius);
    duration(lapTime);
    if (!Number.isSafeInteger(count) || count < 3 || count > 10000)
        throw new RangeError('Invalid waypoint count');
    const pts = Array.from({ length: count }, (_, k) => [-radius * Math.cos(vectors_mjs_1.TWO_PI * k / count), radius * Math.sin(vectors_mjs_1.TWO_PI * k / count), 0]);
    return periodicCwWaypoints(pts, Array(count).fill(lapTime / count), n, options);
}
function teardropCwHold(r, cycle, n, options = {}) {
    return periodicCwWaypoints([r], [cycle], n, options);
}
function executeRelativeManeuvers(target, chase, burns, endTime, targetOptions, chaseOptions = targetOptions, executionOptions = {}) {
    if ((target.t ?? 0) !== (chase.t ?? 0) || targetOptions.mu !== chaseOptions.mu)
        throw new RangeError('Common initial time and central body required');
    const ts = (0, propagate_mjs_1.createPropagationService)(target, targetOptions), cs = (0, propagate_mjs_1.createPropagationService)(chase, chaseOptions), t0 = target.t ?? 0;
    if (ts.stateAt(t0).epochMs !== cs.stateAt(t0).epochMs)
        throw new RangeError('Common epoch required');
    if (!Array.isArray(burns) || !Number.isFinite(endTime) || endTime < t0)
        throw new RangeError('Invalid execution timeline');
    let previous = t0;
    for (const b of burns) {
        (0, vectors_mjs_1.vector3)(b.dv);
        (0, vectors_mjs_1.finite)(b.t);
        if (b.t < previous || b.t > endTime)
            throw new RangeError('Burns must be ordered within execution interval');
        previous = b.t;
    }
    const commands = [];
    for (const b of burns) {
        const ref = ts.stateAt(b.t, { sampled: false });
        if (ref.status !== 'ok')
            return { status: 'target-unavailable', target: ref };
        commands.push({ t: b.t, dv: b.dv, frame: 'RIC', reference: ref });
    }
    const executed = (0, maneuvers_mjs_1.executeManeuvers)(chase, commands, endTime, chaseOptions, executionOptions), T = ts.stateAt(executed.state.t, { sampled: false });
    if (T.status !== 'ok' || executed.status !== 'ok')
        return { status: executed.status === 'ok' ? 'target-unavailable' : executed.status, target: T, executed };
    const rel = (0, frames_mjs_1.relativeRic)(T, executed.state);
    return { status: 'ok', target: T, executed, relative: [...rel.r, ...rel.v] };
}
const rmoe_mjs_2 = require("./rmoe.mjs");
const maneuvers_mjs_2 = require("../maneuvers/maneuvers.mjs");
const exact_mjs_1 = require("./exact.mjs");
function axisDeltaV(axis, dv) {
    (0, vectors_mjs_1.finite)(dv);
    const k = ['R', 'I', 'C'].indexOf(axis);
    if (k < 0)
        throw new RangeError('Expected R, I or C');
    return [0, 1, 2].map(i => i === k ? dv : 0);
}
function applyAxisBurn(state, axis, dv, n) {
    (0, cw_mjs_1.validateMeanMotion)(n);
    const command = axisDeltaV(axis, dv), after = (0, cw_mjs_1.applyRelativeBurn)(state, command);
    return { dv: command, before: state.slice(), after, beforeRmoe: (0, rmoe_mjs_1.rmoeFromState)(state, n), afterRmoe: (0, rmoe_mjs_1.rmoeFromState)(after, n) };
}
function planBurnAtTime(state, n, time, dv, { duration: span = vectors_mjs_1.TWO_PI / n, count = 241 } = {}) {
    (0, cw_mjs_1.relativeState6)(state);
    (0, cw_mjs_1.validateMeanMotion)(n);
    (0, vectors_mjs_1.finite)(time);
    (0, vectors_mjs_1.finite)(span);
    (0, vectors_mjs_1.vector3)(dv);
    if (time < 0 || span < 0 || !Number.isSafeInteger(count) || count < 2 || count > 100000)
        throw new RangeError('Invalid burn preview timeline');
    const before = (0, cw_mjs_1.cwPropagate)(state, n, time), after = (0, cw_mjs_1.applyRelativeBurn)(before, dv), pre = (0, rmoe_mjs_1.rmoeFromState)(before, n), post = (0, rmoe_mjs_1.rmoeFromState)(after, n);
    const times = Array.from({ length: count }, (_, k) => (0, vectors_mjs_1.finite)(time + span * k / (count - 1)));
    const unburned = (0, rmoe_mjs_2.sampleCwTrajectory)(pre, n, 0, span, count), burned = (0, rmoe_mjs_2.sampleCwTrajectory)(post, n, 0, span, count);
    unburned[0] = before.slice();
    burned[0] = after.slice();
    return { status: 'planned', model: 'cw', time, dv: dv.slice(), before, after, beforeRmoe: pre, afterRmoe: post, times, unburned, burned };
}
function planBurnAtPhase(state, n, phase, dv, { axis = 'in-plane', strictFuture = false, ...options } = {}) {
    const next = (0, rmoe_mjs_2.nextNmcPhase)((0, rmoe_mjs_1.rmoeFromState)(state, n), n, phase, { axis, strictFuture });
    if (next.status !== 'ok')
        return next;
    return planBurnAtTime(state, n, next.time, dv, options);
}
function planNmcChange(state, n, desired, { positionTolerance = 1e-8, maxDeltaV = Infinity } = {}) {
    (0, cw_mjs_1.relativeState6)(state);
    (0, cw_mjs_1.validateMeanMotion)(n);
    (0, vectors_mjs_1.finite)(positionTolerance);
    if (positionTolerance < 0 || !(typeof maxDeltaV === 'number' && maxDeltaV >= 0) || !desired || typeof desired !== 'object' || Array.isArray(desired))
        throw new RangeError('Invalid targeting constraints');
    const keys = ['xc', 'yc0', 'C', 'zmax', 'M0', 'dM0'];
    for (const k of Object.keys(desired)) {
        if (!keys.includes(k))
            throw new RangeError('Unknown modal constraint');
        if (!(['M0', 'dM0'].includes(k) && desired[k] === null))
            (0, vectors_mjs_1.finite)(desired[k]);
    }
    if (desired.C < 0 || desired.zmax < 0)
        throw new RangeError('Negative amplitude');
    const [x, y, z, u, v, w] = state, m = (0, rmoe_mjs_1.rmoeFromState)(state, n), tol = positionTolerance;
    let xc = desired.xc ?? m.xc, B = desired.yc0 === undefined ? u / n : (y - desired.yc0) / 2, W = w / n;
    const near = (a, b) => Math.abs(a - b) <= tol;
    const closest = (q, old) => Math.abs(q - old) <= Math.abs(-q - old) ? q : -q;
    const incompatible = () => ({ status: 'position-mismatch' });
    if (desired.M0 != null) {
        const C = desired.C ?? m.C;
        if (C === 0)
            return { status: 'undefined-phase' };
        const xx = x + C * Math.cos(desired.M0), bb = C * Math.sin(desired.M0);
        if (desired.xc !== undefined && !near(xc, xx) || desired.yc0 !== undefined && !near(B, bb))
            return incompatible();
        xc = xx;
        B = bb;
    }
    else if (desired.C !== undefined) {
        const C = desired.C, A = xc - x;
        if (desired.yc0 !== undefined) {
            if (!near(Math.hypot(A, B), C))
                return incompatible();
        }
        else {
            if (Math.abs(A) > C + tol)
                return incompatible();
            const q = Math.min(Math.abs(A), C);
            B = closest(Math.sqrt(C - q) * Math.sqrt(C + q), u / n);
        }
    }
    if (desired.dM0 != null) {
        const Z = desired.zmax ?? m.zmax;
        if (Z === 0)
            return { status: 'undefined-phase' };
        if (!near(z, Z * Math.sin(desired.dM0)))
            return incompatible();
        W = Z * Math.cos(desired.dM0);
    }
    else if (desired.zmax !== undefined) {
        const Z = desired.zmax;
        if (Math.abs(z) > Z + tol)
            return incompatible();
        const q = Math.min(Math.abs(z), Z);
        W = closest(Math.sqrt(Z - q) * Math.sqrt(Z + q), w / n);
    }
    const dv = [n * B - u, n * (xc - 4 * x) / 2 - v, n * W - w].map(vectors_mjs_1.finite), cost = (0, vectors_mjs_1.norm)(dv);
    if (cost > maxDeltaV)
        return { status: 'impulse-budget', requiredDeltaV: cost };
    const after = (0, cw_mjs_1.applyRelativeBurn)(state, dv), achieved = (0, rmoe_mjs_1.rmoeFromState)(after, n);
    for (const k of ['xc', 'yc0', 'C', 'zmax'])
        if (desired[k] !== undefined && !near(achieved[k], desired[k]))
            return { status: 'target-residual', achieved };
    for (const [k, a] of [['M0', 'C'], ['dM0', 'zmax']])
        if (desired[k] !== undefined) {
            if (desired[k] === null ? achieved[a] > tol : achieved[k] === null || 2 * achieved[a] * Math.abs(Math.sin((achieved[k] - desired[k]) / 2)) > tol)
                return { status: 'target-residual', achieved };
        }
    return { status: 'planned', dv, totalDv: cost, before: state.slice(), after, beforeRmoe: m, afterRmoe: achieved };
}
function planBarHop(state, distance, n, time, axis, { arrivalVelocity = [0, 0, 0], positionTolerance = 1e-8, singularTol = 1e-10 } = {}) {
    (0, cw_mjs_1.relativeState6)(state);
    (0, vectors_mjs_1.finite)(distance);
    duration(time);
    (0, cw_mjs_1.validateMeanMotion)(n);
    (0, vectors_mjs_1.finite)(positionTolerance);
    if (positionTolerance < 0)
        throw new RangeError('Invalid position tolerance');
    if (arrivalVelocity !== null)
        (0, vectors_mjs_1.vector3)(arrivalVelocity);
    const k = axis === 'R' ? 0 : 1, dest = [0, 0, 0];
    dest[k] = distance;
    if (state.slice(0, 3).some((p, i) => i !== k && Math.abs(p) > positionTolerance))
        return { status: 'start-off-axis' };
    const sol = (0, cw_mjs_1.cwTransferVelocity)(state.slice(0, 3), dest, n, time, { singularTol, positionTol: positionTolerance });
    const constrained = sol.status === 'nonunique-cross-track' && state[2] === 0;
    if (sol.status !== 'unique' && !constrained)
        return { status: sol.status };
    const departureDv = (0, vectors_mjs_1.subtract)(sol.v, state.slice(3)), depart = (0, cw_mjs_1.applyRelativeBurn)(state, departureDv), arrive = (0, cw_mjs_1.cwPropagate)(depart, n, time);
    const error = (0, vectors_mjs_1.norm)((0, vectors_mjs_1.subtract)(arrive.slice(0, 3), dest));
    if (error > positionTolerance)
        return { status: 'endpoint-residual', error };
    const arrivalDv = arrivalVelocity === null ? [0, 0, 0] : (0, vectors_mjs_1.subtract)(arrivalVelocity, arrive.slice(3)), after = (0, cw_mjs_1.applyRelativeBurn)(arrive, arrivalDv);
    return { status: 'planned', axis, constrained, depart, arrive, after, departureDv, arrivalDv, error, totalDv: (0, vectors_mjs_1.norm)(departureDv) + (0, vectors_mjs_1.norm)(arrivalDv), time, burns: [{ t: 0, dv: departureDv }, ...(arrivalVelocity === null ? [] : [{ t: time, dv: arrivalDv }])] };
}
function planRBarHop(state, distance, n, time, options) { return planBarHop(state, distance, n, time, 'R', options); }
function planVBarHop(state, distance, n, time, options) { return planBarHop(state, distance, n, time, 'I', options); }
function previewRelativeImpulse(target, chase, time, dv, targetOptions, chaseOptions = targetOptions, { duration: span = 0, count = 121 } = {}) {
    (0, vectors_mjs_1.vector3)(dv);
    (0, vectors_mjs_1.finite)(time);
    (0, vectors_mjs_1.finite)(span);
    if (span < 0 || !Number.isSafeInteger(count) || count < 2 || count > 10000)
        throw new RangeError('Invalid nonlinear preview timeline');
    if ((target.t ?? 0) !== (chase.t ?? 0) || time < (target.t ?? 0) || targetOptions.mu !== chaseOptions.mu)
        throw new RangeError('Common time and central body required');
    const ts = (0, propagate_mjs_1.createPropagationService)(target, targetOptions), cs = (0, propagate_mjs_1.createPropagationService)(chase, chaseOptions), T = ts.stateAt(time, { sampled: false }), S = cs.stateAt(time, { sampled: false });
    if (T.status !== 'ok' || S.status !== 'ok')
        return { status: 'unavailable', target: T, chase: S };
    if (T.epochMs !== S.epochMs)
        throw new RangeError('Common epoch required');
    const impulse = (0, maneuvers_mjs_2.applyImpulse)(S, dv, targetOptions.mu, { frame: 'RIC', reference: T }), before = (0, frames_mjs_1.relativeRic)(T, S), after = (0, frames_mjs_1.relativeRic)(T, { ...S, r: impulse.r, v: impulse.v });
    const result = { status: 'ok', time, target: T, chase: S, impulse, before: [...before.r, ...before.v], after: [...after.r, ...after.v] };
    if (span > 0) {
        const post = (0, propagate_mjs_1.createPropagationService)({ r: impulse.r, v: impulse.v, t: time }, chaseOptions);
        const times = Array.from({ length: count }, (_, k) => (0, vectors_mjs_1.finite)(time + span * k / (count - 1)));
        const unburned = times.map(t => (0, exact_mjs_1.relativeAt)(ts, cs, t)), burned = times.map(t => (0, exact_mjs_1.relativeAt)(ts, post, t));
        result.trajectory = { times, unburned, burned, complete: [...unburned, ...burned].every(x => x.status === 'ok') };
    }
    return result;
}
function planNmcChangeAtTime(state, n, time, desired, { positionTolerance = 1e-8, maxDeltaV = Infinity, ...preview } = {}) {
    (0, cw_mjs_1.relativeState6)(state);
    (0, cw_mjs_1.validateMeanMotion)(n);
    (0, vectors_mjs_1.finite)(time);
    if (time < 0)
        throw new RangeError('Future time required');
    const before = (0, cw_mjs_1.cwPropagate)(state, n, time), plan = planNmcChange(before, n, desired, { positionTolerance, maxDeltaV });
    if (plan.status !== 'planned')
        return { ...plan, time, before };
    return { ...planBurnAtTime(state, n, time, plan.dv, preview), totalDv: plan.totalDv };
}
function planNmcChangeAtPhase(state, n, phase, desired, { axis = 'in-plane', strictFuture = false, ...options } = {}) {
    const next = (0, rmoe_mjs_2.nextNmcPhase)((0, rmoe_mjs_1.rmoeFromState)(state, n), n, phase, { axis, strictFuture });
    return next.status === 'ok' ? planNmcChangeAtTime(state, n, next.time, desired, options) : next;
}
function planNmcDelta(state, n, changes, options = {}) {
    const before = (0, rmoe_mjs_1.rmoeFromState)(state, n), desired = {};
    if (!changes || typeof changes !== 'object' || Array.isArray(changes))
        throw new RangeError('Invalid modal changes');
    for (const [k, d] of Object.entries(changes)) {
        if (!['xc', 'yc0', 'C', 'zmax', 'M0', 'dM0'].includes(k))
            throw new RangeError('Unknown modal constraint');
        (0, vectors_mjs_1.finite)(d);
        if (before[k] === null)
            return { status: 'undefined-phase' };
        desired[k] = (0, vectors_mjs_1.finite)(before[k] + d);
    }
    return planNmcChange(state, n, desired, options);
}

},
"relative-motion/rmoe.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rmoeFromState = rmoeFromState;
exports.stateFromRmoe = stateFromRmoe;
exports.rmoeAt = rmoeAt;
exports.driftRate = driftRate;
exports.sampleCwTrajectory = sampleCwTrajectory;
exports.nmcLoop = nmcLoop;
exports.timeToPhase = timeToPhase;
exports.rmoeBurnRules = rmoeBurnRules;
exports.classifyRelativeMotion = classifyRelativeMotion;
exports.rmoeFromCoes = rmoeFromCoes;
exports.coesFromRmoe = coesFromRmoe;
exports.boundaryTable = boundaryTable;
exports.coeDifference = coeDifference;
exports.coeFromDifference = coeFromDifference;
exports.chaseOrbitCharacteristics = chaseOrbitCharacteristics;
exports.nextNmcPhase = nextNmcPhase;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const cw_mjs_1 = require("./cw.mjs");
const frames_mjs_1 = require("../frames/frames.mjs");
const numerics_mjs_1 = require("../foundations/numerics.mjs");
function mode(m) { for (const k of ['xc', 'yc0', 'C', 'zmax'])
    (0, vectors_mjs_1.finite)(m[k]); if (m.C < 0 || m.zmax < 0)
    throw new RangeError('Negative amplitude'); for (const [k, a] of [['M0', m.C], ['dM0', m.zmax]]) {
    if (m[k] === null) {
        if (a !== 0)
            throw new RangeError('Nonzero amplitude requires phase');
    }
    else
        (0, vectors_mjs_1.finite)(m[k]);
} return m; }
const phase = (y, x, a) => a === 0 ? null : (0, vectors_mjs_1.wrapPositive)(Math.atan2(y, x), vectors_mjs_1.TWO_PI);
function rmoeFromState(state, n) {
    (0, cw_mjs_1.relativeState6)(state);
    (0, cw_mjs_1.validateMeanMotion)(n);
    const [x, y, z, u, v, w] = state;
    const xc = (0, vectors_mjs_1.finite)(4 * x + 2 * v / n), yc0 = (0, vectors_mjs_1.finite)(y - 2 * u / n), C = (0, vectors_mjs_1.finite)(Math.hypot(xc - x, u / n)), zmax = (0, vectors_mjs_1.finite)(Math.hypot(z, w / n));
    return { xc, yc0, C, zmax, M0: phase(u / n, xc - x, C), dM0: phase(z, w / n, zmax) };
}
function stateFromRmoe(m, n, t = 0) {
    mode(m);
    (0, cw_mjs_1.validateMeanMotion)(n);
    (0, vectors_mjs_1.finite)(t);
    const M = (0, vectors_mjs_1.finite)(n * t + (m.M0 ?? 0)), D = (0, vectors_mjs_1.finite)(n * t + (m.dM0 ?? 0));
    const drift = -1.5 * n * m.xc;
    return [m.xc - m.C * Math.cos(M), m.yc0 + drift * t + 2 * m.C * Math.sin(M), m.zmax * Math.sin(D), n * m.C * Math.sin(M), drift + 2 * n * m.C * Math.cos(M), n * m.zmax * Math.cos(D)].map(x => (0, vectors_mjs_1.finite)(x));
}
function rmoeAt(m, n, t) {
    mode(m);
    (0, cw_mjs_1.validateMeanMotion)(n);
    (0, vectors_mjs_1.finite)(t);
    return { ...m, yc0: (0, vectors_mjs_1.finite)(m.yc0 - 1.5 * n * m.xc * t), M0: m.M0 === null ? null : (0, vectors_mjs_1.wrapPositive)((0, vectors_mjs_1.finite)(m.M0 + n * t), vectors_mjs_1.TWO_PI), dM0: m.dM0 === null ? null : (0, vectors_mjs_1.wrapPositive)((0, vectors_mjs_1.finite)(m.dM0 + n * t), vectors_mjs_1.TWO_PI) };
}
function driftRate(m, n, a) {
    mode(m);
    (0, cw_mjs_1.validateMeanMotion)(n);
    (0, vectors_mjs_1.finite)(a);
    if (!(a > 0))
        throw new RangeError('Positive target radius required');
    return { kmPerSec: (0, vectors_mjs_1.finite)(-1.5 * n * m.xc), kmPerRev: (0, vectors_mjs_1.finite)(-3 * Math.PI * m.xc), radPerRev: (0, vectors_mjs_1.finite)(-3 * Math.PI * m.xc / a) };
}
function countCheck(count, min = 1) { if (!Number.isSafeInteger(count) || count < min || count > 1000000)
    throw new RangeError('Invalid sample count'); }
function sampleCwTrajectory(m, n, t0, t1, count) {
    countCheck(count);
    (0, vectors_mjs_1.finite)(t0);
    (0, vectors_mjs_1.finite)(t1);
    return Array.from({ length: count }, (_, k) => stateFromRmoe(m, n, count === 1 ? t0 : t0 + (t1 - t0) * k / (count - 1)));
}
function nmcLoop(m, count = 120) {
    mode(m);
    countCheck(count, 3);
    return Array.from({ length: count + 1 }, (_, k) => { const q = 2 * Math.PI * k / count; return [m.xc - m.C * Math.cos((m.M0 ?? 0) + q), m.yc0 + 2 * m.C * Math.sin((m.M0 ?? 0) + q), m.zmax * Math.sin((m.dM0 ?? 0) + q)]; });
}
function timeToPhase(now, target, n) {
    (0, cw_mjs_1.validateMeanMotion)(n);
    (0, vectors_mjs_1.finite)(now);
    (0, vectors_mjs_1.finite)(target);
    return (0, vectors_mjs_1.finite)((0, vectors_mjs_1.wrapPositive)(target - now, vectors_mjs_1.TWO_PI) / n);
}
function rmoeBurnRules(n) {
    (0, cw_mjs_1.validateMeanMotion)(n);
    const sign = x => { (0, vectors_mjs_1.finite)(x); return x < 0 ? -1 : 1; };
    return Object.freeze({ recenter: dy => (0, vectors_mjs_1.finite)(-n * (0, vectors_mjs_1.finite)(dy) / 2), resize: (dC, s) => (0, vectors_mjs_1.finite)(sign(s) * n * (0, vectors_mjs_1.finite)(dC)), raise: dx => (0, vectors_mjs_1.finite)(n * (0, vectors_mjs_1.finite)(dx) / 2), driftOverRevs: (dy, k) => { (0, vectors_mjs_1.finite)(k); if (!(k > 0))
            throw new RangeError('Positive revolution count required'); return (0, vectors_mjs_1.finite)(-n * (0, vectors_mjs_1.finite)(dy) / (6 * Math.PI * k)); }, crossTrack: (dz, s) => (0, vectors_mjs_1.finite)(sign(s) * n * (0, vectors_mjs_1.finite)(dz)) });
}
function classifyRelativeMotion(m) {
    mode(m);
    const eps = Math.max(.01, .002 * Math.max(Math.abs(m.xc), m.C, m.zmax, 1));
    const code = Number(Math.abs(m.xc) > eps) * 4 + Number(m.C > eps) * 2 + Number(m.zmax > eps);
    return { key: ['perch', 'cross-track', 'stationary-nmc', 'nmc-cross-track', 'linear-drift', 'drifting-cross-track', 'drifting-nmc', 'corkscrew'][code], atTarget: code === 0 && Math.abs(m.yc0) <= eps };
}
function coe(c, target = false) { for (const k of ['a', 'e', 'i', 'raan', 'argp', 'nu'])
    (0, vectors_mjs_1.finite)(c[k]); if (!(c.a > 0 && c.e >= 0 && c.e < 1 && c.i >= 0 && c.i <= Math.PI) || target && c.e > 1e-10)
    throw new RangeError('Requires circular target and elliptic chase'); return c; }
function meanFromTrue(c) {
    const E = Math.atan2(Math.sqrt((1 - c.e) * (1 + c.e)) * Math.sin(c.nu), c.e + Math.cos(c.nu));
    return E - c.e * Math.sin(E);
}
function trueFromMean(M, e) {
    M = (0, vectors_mjs_1.wrapSigned)(M, vectors_mjs_1.TWO_PI);
    if (M === 0)
        return 0;
    const root = (0, numerics_mjs_1.solveBracketed)(E => E - e * Math.sin(E) - M, -Math.PI, Math.PI, { xTol: 1e-13, fTol: 1e-13 });
    if (!root.converged)
        throw new RangeError('Element mapping Kepler solve failed');
    const E = root.root;
    return (0, vectors_mjs_1.wrapPositive)(Math.atan2(Math.sqrt((1 - e) * (1 + e)) * Math.sin(E), Math.cos(E) - e), vectors_mjs_1.TWO_PI);
}
function orbitAxes(c) { const Q = (0, frames_mjs_1.pqwToEciMatrix)(c.raan, c.i, c.argp + c.nu); return [0, 1, 2].map(j => Q.map(row => row[j])); }
function planeNormal(c) { return (0, frames_mjs_1.pqwToEciMatrix)(c.raan, c.i, 0).map(row => row[2]); }
function rmoeFromCoes(target, chase, mu) {
    coe(target, true);
    coe(chase);
    const a = target.a, n = (0, cw_mjs_1.circularMeanMotion)(a, mu), i = target.i, u = target.argp + target.nu, M = meanFromTrue(chase), dO = (0, vectors_mjs_1.wrapSigned)(chase.raan - target.raan, vectors_mjs_1.TWO_PI), di = chase.i - i;
    const xc = chase.a - a, C = chase.a * chase.e, yc0 = a * (0, vectors_mjs_1.wrapSigned)(chase.argp + M - u + dO * Math.cos(i), vectors_mjs_1.TWO_PI);
    let z, w;
    if (Math.abs(Math.sin(i)) < .02) {
        const [R, I, N] = orbitAxes(target), h = planeNormal(chase), hr = (0, vectors_mjs_1.dot)(h, R), hi = (0, vectors_mjs_1.dot)(h, I), s = Math.hypot(hr, hi), d = (0, vectors_mjs_1.dot)(h, N);
        if (d <= 0)
            throw new RangeError('Course map requires nearby orbital planes');
        const f = s === 0 ? 1 : Math.atan2(s, d) / s;
        z = -a * f * hr;
        w = -a * f * hi;
    }
    else {
        z = a * (di * Math.sin(u) - dO * Math.sin(i) * Math.cos(u));
        w = a * (di * Math.cos(u) + dO * Math.sin(i) * Math.sin(u));
    }
    const zmax = Math.hypot(z, w);
    return mode({ xc, yc0, C, zmax, M0: C === 0 ? null : (0, vectors_mjs_1.wrapPositive)(M, vectors_mjs_1.TWO_PI), dM0: phase(z, w, zmax), n });
}
function coesFromRmoe(target, m) {
    coe(target, true);
    mode(m);
    const a = target.a, i = target.i, u = target.argp + target.nu, ac = a + m.xc, e = m.C / ac, M = m.M0 ?? 0, D = m.dM0 ?? 0;
    if (!(ac > 0 && e >= 0 && e < 1))
        throw new RangeError('Course map requires elliptic chase');
    const z = m.zmax * Math.sin(D), w = m.zmax * Math.cos(D);
    let ic, O;
    if (Math.abs(Math.sin(i)) < .02) {
        const [R, I, N] = orbitAxes(target), th = m.zmax / a;
        if (th >= Math.PI / 2)
            throw new RangeError('Course map requires nearby orbital planes');
        const h = (0, vectors_mjs_1.add)((0, vectors_mjs_1.scale)(N, Math.cos(th)), (0, vectors_mjs_1.scale)((0, vectors_mjs_1.add)((0, vectors_mjs_1.scale)(R, Math.sin(D)), (0, vectors_mjs_1.scale)(I, Math.cos(D))), -Math.sin(th)));
        ic = Math.atan2(Math.hypot(h[0], h[1]), h[2]);
        O = Math.hypot(h[0], h[1]) < 1e-12 ? target.raan : Math.atan2(h[0], -h[1]);
    }
    else {
        ic = i + (z * Math.sin(u) + w * Math.cos(u)) / a;
        O = target.raan + (w * Math.sin(u) - z * Math.cos(u)) / (a * Math.sin(i));
    }
    const dO = (0, vectors_mjs_1.wrapSigned)(O - target.raan, vectors_mjs_1.TWO_PI);
    return coe({ a: ac, e, i: ic, raan: (0, vectors_mjs_1.wrapPositive)(O, vectors_mjs_1.TWO_PI), argp: (0, vectors_mjs_1.wrapPositive)(u + m.yc0 / a - dO * Math.cos(i) - M, vectors_mjs_1.TWO_PI), nu: trueFromMean(M, e) });
}
function boundaryTable(m, n) {
    mode(m);
    (0, cw_mjs_1.validateMeanMotion)(n);
    const drift = -1.5 * n * m.xc;
    return { inPlane: [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2].map(M => ({ M, x: m.xc - m.C * Math.cos(M), y: m.yc0 + 2 * m.C * Math.sin(M), vx: n * m.C * Math.sin(M), vy: drift + 2 * n * m.C * Math.cos(M) })), cross: [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2].map(D => ({ D, z: m.zmax * Math.sin(D), vz: n * m.zmax * Math.cos(D) })) };
}
function coeDifference(target, chase) {
    coe(target);
    coe(chase);
    return { da: chase.a - target.a, de: chase.e - target.e, di: chase.i - target.i, draan: (0, vectors_mjs_1.wrapSigned)(chase.raan - target.raan, vectors_mjs_1.TWO_PI), dargp: (0, vectors_mjs_1.wrapSigned)(chase.argp - target.argp, vectors_mjs_1.TWO_PI), dnu: (0, vectors_mjs_1.wrapSigned)(chase.nu - target.nu, vectors_mjs_1.TWO_PI) };
}
function coeFromDifference(target, d) {
    coe(target);
    for (const k of ['da', 'de', 'di', 'draan', 'dargp', 'dnu'])
        (0, vectors_mjs_1.finite)(d[k]);
    return coe({ a: target.a + d.da, e: target.e + d.de, i: target.i + d.di, raan: (0, vectors_mjs_1.wrapPositive)(target.raan + d.draan, vectors_mjs_1.TWO_PI), argp: (0, vectors_mjs_1.wrapPositive)(target.argp + d.dargp, vectors_mjs_1.TWO_PI), nu: (0, vectors_mjs_1.wrapPositive)(target.nu + d.dnu, vectors_mjs_1.TWO_PI) });
}
function chaseOrbitCharacteristics(target, chase, mu) {
    coe(target, true);
    coe(chase);
    const n = (0, cw_mjs_1.circularMeanMotion)(target.a, mu);
    const ht = planeNormal(target), hc = planeNormal(chase);
    const theta = Math.atan2((0, vectors_mjs_2.norm)((0, vectors_mjs_2.cross)(ht, hc)), (0, vectors_mjs_1.dot)(ht, hc));
    return { xc: (0, vectors_mjs_1.finite)(chase.a - target.a), C: (0, vectors_mjs_1.finite)(chase.a * chase.e), theta, zmax: (0, vectors_mjs_1.finite)(chase.a * theta), n, approximation: 'circular-reference-small-separation' };
}
function nextNmcPhase(m, n, target, { axis = 'in-plane', strictFuture = false } = {}) {
    mode(m);
    (0, cw_mjs_1.validateMeanMotion)(n);
    (0, vectors_mjs_1.finite)(target);
    if (!['in-plane', 'cross-track'].includes(axis) || typeof strictFuture !== 'boolean')
        throw new RangeError('Invalid phase options');
    const now = axis === 'in-plane' ? m.M0 : m.dM0, amp = axis === 'in-plane' ? m.C : m.zmax;
    if (amp === 0 || now === null)
        return { status: 'undefined-phase', time: null };
    const d = (0, vectors_mjs_1.wrapPositive)(target - now, vectors_mjs_1.TWO_PI), same = Math.min(d, vectors_mjs_1.TWO_PI - d) <= 16 * Number.EPSILON * vectors_mjs_1.TWO_PI;
    const time = (0, vectors_mjs_1.finite)((same ? (strictFuture ? vectors_mjs_1.TWO_PI : 0) : d) / n);
    return { status: 'ok', time, mode: rmoeAt(m, n, time), state: stateFromRmoe(m, n, time) };
}
const vectors_mjs_2 = require("../foundations/vectors.mjs");

},
"secular/secular.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.secularJ2Rates = secularJ2Rates;
exports.sunSynchronousInclination = sunSynchronousInclination;
exports.nodeMeanLocalTime = nodeMeanLocalTime;
exports.ellipseFromApsisAltitudes = ellipseFromApsisAltitudes;
exports.averagedDragRates = averagedDragRates;
exports.averagedDecayHistory = averagedDecayHistory;
exports.geoLongitudeModel = geoLongitudeModel;
exports.advanceGeoLongitude = advanceGeoLongitude;
exports.completeEllipticK = completeEllipticK;
exports.geoLibrationPeriod = geoLibrationPeriod;
exports.inclinedGeoPoint = inclinedGeoPoint;
exports.solarPressureEccentricity = solarPressureEccentricity;
exports.tidalAccelerationScale = tidalAccelerationScale;
exports.geoTiltLesson = geoTiltLesson;
exports.geosynchronousRadius = geosynchronousRadius;
exports.apoapsisLatitude = apoapsisLatitude;
exports.perturbationMagnitudeEstimates = perturbationMagnitudeEstimates;
exports.dragHeatProxy = dragHeatProxy;
exports.geoStationkeepingLesson = geoStationkeepingLesson;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const profiles_mjs_1 = require("../foundations/constants/profiles.mjs");
const forces_mjs_1 = require("../propagation/forces.mjs");
const integrators_mjs_1 = require("../propagation/integrators.mjs");
const { TIME: T } = profiles_mjs_1.constants;
function positive(x) { if (!((0, vectors_mjs_1.finite)(x) > 0))
    throw new RangeError('Positive parameter required'); return x; }
function ellipse(a, e) { positive(a); if ((0, vectors_mjs_1.finite)(e) < 0 || e >= 1)
    throw new RangeError('Bound ellipse required'); }
function inclination(i) { if ((0, vectors_mjs_1.finite)(i) < 0 || i > Math.PI)
    throw new RangeError('Inclination outside [0,pi]'); }
function secularJ2Rates(a, e, i, { mu, re, J2 }) {
    ellipse(a, e);
    inclination(i);
    (0, profiles_mjs_1.validateMu)(mu);
    positive(re);
    (0, vectors_mjs_1.finite)(J2);
    if (a * (1 - e) <= re)
        throw new RangeError('Ellipse intersects reference surface');
    const p = a * (1 - e) * (1 + e), n = Math.sqrt(mu / a) / a, c = Math.cos(i), f = J2 * n * (re / p) ** 2;
    return { p, n, raanRate: (0, vectors_mjs_1.finite)(-1.5 * f * c), argpRate: (0, vectors_mjs_1.finite)(.75 * f * (5 * c * c - 1)),
        raanDefined: Math.abs(Math.sin(i)) > 32 * Number.EPSILON, argpDefined: e > 0 && Math.abs(Math.sin(i)) > 32 * Number.EPSILON };
}
function sunSynchronousInclination(a, e, earth, { sunRate = vectors_mjs_1.TWO_PI / (T.TROPICAL_YEAR_DAYS * T.DAY_S) } = {}) {
    (0, vectors_mjs_1.finite)(sunRate);
    const k = secularJ2Rates(a, e, 0, earth).raanRate;
    const c = k === 0 ? null : sunRate / k;
    if (c === null)
        return { status: sunRate === 0 ? 'nonunique' : 'infeasible', inclination: null, cosInclination: null, sunRate };
    if (Math.abs(c) > 1)
        return { status: 'infeasible', inclination: null, cosInclination: c, sunRate };
    const i = Math.acos(c);
    return { status: Math.abs(c) === 1 ? 'degenerate-plane' : 'ok', inclination: i, cosInclination: c, sunRate };
}
function nodeMeanLocalTime(raan, meanSunRa) {
    const asc = (12 + (0, vectors_mjs_1.wrapPi)((0, vectors_mjs_1.finite)(raan) - (0, vectors_mjs_1.finite)(meanSunRa)) * 12 / Math.PI) % 24;
    return { ascending: asc, descending: (asc + 12) % 24 };
}
function ellipseFromApsisAltitudes(hp, ha, re) {
    positive(re);
    if ((0, vectors_mjs_1.finite)(hp) < 0 || (0, vectors_mjs_1.finite)(ha) < hp)
        throw new RangeError('Expected 0 <= periapsis altitude <= apoapsis altitude');
    const rp = re + hp, ra = re + ha, a = (rp + ra) / 2, e = (ra - rp) / (ra + rp);
    return { a: (0, vectors_mjs_1.finite)(a), e: (0, vectors_mjs_1.finite)(e), rp, ra };
}
function averagedDragRates(a, e, { mu, re, areaToMass, cd = 2.2, solar = 'mean', quadrature = 360 }) {
    ellipse(a, e);
    (0, profiles_mjs_1.validateMu)(mu);
    positive(re);
    if (a * (1 - e) < re)
        throw new RangeError('Ellipse intersects reference surface');
    if ((0, vectors_mjs_1.finite)(areaToMass) < 0 || (0, vectors_mjs_1.finite)(cd) < 0 || !Number.isSafeInteger(quadrature) || quadrature < 4 || quadrature > 100000)
        throw new RangeError('Invalid drag or quadrature parameters');
    let sumA = 0, sumE = 0;
    const w = vectors_mjs_1.TWO_PI / quadrature, P = vectors_mjs_1.TWO_PI * a / Math.sqrt(mu / a), B = cd * areaToMass;
    for (let k = 0; k < quadrature; k++) {
        const c = Math.cos(w * (k + .5)), q = 1 - e * c, rho = (0, forces_mjs_1.atmosphericDensity)(a * q - re, solar);
        sumA += rho * (1 + e * c) ** 1.5 / Math.sqrt(q);
        sumE += rho * c * Math.sqrt((1 + e * c) / q);
    }
    return { da: (0, vectors_mjs_1.finite)(-1000 * B * a * a * w * sumA / P), de: e === 0 ? 0 : (0, vectors_mjs_1.finite)(-1000 * B * a * (1 - e * e) * w * sumE / P) };
}
function averagedDecayHistory(initial, options, { duration, maxStep = 86400, maxDeltaA = 1, minAltitude = 120, maxSteps = 20000 } = {}) {
    (0, vectors_mjs_1.finite)(duration);
    positive(maxStep);
    positive(maxDeltaA);
    if (duration < 0 || (0, vectors_mjs_1.finite)(minAltitude) < 0 || !Number.isSafeInteger(maxSteps) || maxSteps < 1 || maxSteps > 100000)
        throw new RangeError('Invalid decay controls');
    let { a, e } = initial;
    ellipse(a, e);
    positive(options.re);
    let t = 0;
    const samples = [{ t, a, e }];
    const below = (aa, ee) => aa * (1 - ee) - options.re <= minAltitude;
    const f = (_t, y) => { if (below(...y))
        throw new RangeError('Stage at or below minimum altitude'); const q = averagedDragRates(y[0], y[1], options); return [q.da, q.de]; };
    if (below(a, e))
        return { status: 'minimum-altitude', samples, t };
    for (let k = 0; k < maxSteps && t < duration; k++) {
        try {
            const rate = f(t, [a, e]), h = Math.min(duration - t, maxStep, rate[0] === 0 ? Infinity : maxDeltaA / Math.abs(rate[0]));
            if (!(h > 0) || t + h === t)
                return { status: 'step-resolution', samples, t };
            const next = (0, integrators_mjs_1.rkStep)('RK4', f, t, [a, e], h).y;
            if (next[0] <= 0 || next[1] < 0 || next[1] >= 1 || below(...next))
                return { status: 'minimum-altitude-or-invalid-stage', samples, t };
            [a, e] = next;
            t = h === duration - t ? duration : t + h;
            samples.push({ t, a, e });
        }
        catch (err) {
            if (!(err instanceof RangeError))
                throw err;
            return { status: 'invalid-stage', samples, t, reason: err.message };
        }
    }
    return { status: t === duration ? 'ok' : 'step-limit', samples, t };
}
function geoLongitudeModel({ mu, re, J22, phase, rGeo }) {
    (0, profiles_mjs_1.validateMu)(mu);
    positive(re);
    positive(rGeo);
    positive(J22);
    (0, vectors_mjs_1.finite)(phase);
    const K = 18 * mu * re ** 2 * J22 / rGeo ** 5, n = Math.sqrt(mu / rGeo) / rGeo;
    return { K, n, stable: [(0, vectors_mjs_1.wrapPi)(phase + Math.PI / 2), (0, vectors_mjs_1.wrapPi)(phase - Math.PI / 2)], unstable: [(0, vectors_mjs_1.wrapPi)(phase), (0, vectors_mjs_1.wrapPi)(phase + Math.PI)],
        tangentialAcceleration: lon => (0, vectors_mjs_1.finite)(-K * rGeo / 3 * Math.sin(2 * ((0, vectors_mjs_1.finite)(lon) - phase))), longitudeAcceleration: lon => (0, vectors_mjs_1.finite)(K * Math.sin(2 * ((0, vectors_mjs_1.finite)(lon) - phase))),
        energy: (lon, rate) => (0, vectors_mjs_1.finite)(rate ** 2 / 2 + K / 2 * Math.cos(2 * ((0, vectors_mjs_1.finite)(lon) - phase))), semimajorOffset: rate => (0, vectors_mjs_1.finite)(-2 * rGeo * (0, vectors_mjs_1.finite)(rate) / (3 * n)) };
}
function advanceGeoLongitude(initial, model, dt, { maxStep = 86400, maxSteps = 100000 } = {}) {
    (0, vectors_mjs_1.finite)(dt);
    positive(maxStep);
    let { longitude, rate } = initial;
    (0, vectors_mjs_1.finite)(longitude);
    (0, vectors_mjs_1.finite)(rate);
    const count = Math.max(1, Math.ceil(Math.abs(dt) / maxStep));
    if (!Number.isSafeInteger(maxSteps) || maxSteps < 1 || count > maxSteps)
        throw new RangeError('Longitude step limit');
    const h = dt / count;
    let a = model.longitudeAcceleration(longitude);
    for (let j = 0; j < count; j++) {
        longitude = (0, vectors_mjs_1.finite)(longitude + rate * h + .5 * a * h * h);
        const next = model.longitudeAcceleration(longitude);
        rate = (0, vectors_mjs_1.finite)(rate + .5 * (a + next) * h);
        a = next;
    }
    return { longitude, rate, steps: count };
}
function completeEllipticK(m) {
    if ((0, vectors_mjs_1.finite)(m) < 0 || m > 1)
        throw new RangeError('Parameter outside [0,1]');
    if (m === 1)
        return Infinity;
    let a = 1, b = Math.sqrt(1 - m);
    for (let i = 0; i < 64; i++) {
        if (Math.abs(a - b) <= 4 * Number.EPSILON * a)
            return Math.PI / (2 * a);
        const next = (a + b) / 2;
        b = Math.sqrt(a * b);
        a = next;
    }
    throw new RangeError('AGM did not converge');
}
function geoLibrationPeriod(K, amplitude) {
    positive(K);
    if ((0, vectors_mjs_1.finite)(amplitude) < 0 || amplitude > Math.PI / 2)
        throw new RangeError('Amplitude outside libration region');
    return amplitude === Math.PI / 2 ? Infinity : 4 * completeEllipticK(Math.sin(amplitude) ** 2) / Math.sqrt(2 * K);
}
function inclinedGeoPoint(i, u) {
    inclination(i);
    (0, vectors_mjs_1.finite)(u);
    return { latitude: Math.atan2(Math.sin(i) * Math.sin(u), Math.hypot(Math.cos(u), Math.cos(i) * Math.sin(u))), longitudeOffset: Math.hypot(Math.cos(u), Math.cos(i) * Math.sin(u)) <= 32 * Number.EPSILON ? null : (0, vectors_mjs_1.wrapPi)(Math.atan2(Math.cos(i) * Math.sin(u), Math.cos(u)) - u) };
}
function solarPressureEccentricity(t, { acceleration, speed, sunRate }) {
    (0, vectors_mjs_1.finite)(t);
    if ((0, vectors_mjs_1.finite)(acceleration) < 0)
        throw new RangeError('Negative SRP magnitude');
    positive(speed);
    positive(sunRate);
    const radius = 3 * acceleration / (2 * speed * sunRate), L = sunRate * t, ex = -2 * radius * Math.sin(L / 2) ** 2, ey = radius * Math.sin(L);
    return { ex: (0, vectors_mjs_1.finite)(ex), ey: (0, vectors_mjs_1.finite)(ey), e: Math.hypot(ex, ey), argp: ex === 0 && ey === 0 ? null : Math.atan2(ey, ex) };
}
function tidalAccelerationScale(muThird, r, d) {
    (0, profiles_mjs_1.validateMu)(muThird);
    positive(r);
    positive(d);
    return (0, vectors_mjs_1.finite)(2 * muThird / d / d * (r / d));
}
function geoTiltLesson(t, { maxInclination, period }) {
    (0, vectors_mjs_1.finite)(t);
    if ((0, vectors_mjs_1.finite)(maxInclination) < 0)
        throw new RangeError('Invalid amplitude');
    positive(period);
    const q = Math.PI * t / period;
    return { signedInclination: maxInclination * Math.sin(q), rate: maxInclination * Math.PI / period * Math.cos(q), node: (0, vectors_mjs_1.wrapPi)(Math.PI / 2 - q) };
}
function geosynchronousRadius(mu, omega) {
    (0, profiles_mjs_1.validateMu)(mu);
    positive(omega);
    return (0, vectors_mjs_1.finite)(Math.cbrt(mu / omega / omega));
}
function apoapsisLatitude(i, argp) {
    inclination(i);
    (0, vectors_mjs_1.finite)(argp);
    return Math.asin(Math.max(-1, Math.min(1, -Math.sin(i) * Math.sin(argp))));
}
function perturbationMagnitudeEstimates(h, earth, { areaToMass = profiles_mjs_1.constants.ATMOSPHERE.AREA.nominal, cd = profiles_mjs_1.constants.LESSON.cd, cr = profiles_mjs_1.constants.LESSON.cr, solar = 'mean', pressure = profiles_mjs_1.constants.LESSON.pSun, muSun = profiles_mjs_1.constants.LESSON.muSun, muMoon = profiles_mjs_1.constants.LESSON.muMoon, dSun = profiles_mjs_1.constants.LESSON.dSun, dMoon = profiles_mjs_1.constants.LESSON.dMoon } = {}) {
    if ((0, vectors_mjs_1.finite)(h) < 0 || (0, vectors_mjs_1.finite)(areaToMass) < 0 || (0, vectors_mjs_1.finite)(cd) < 0 || (0, vectors_mjs_1.finite)(cr) < 0 || (0, vectors_mjs_1.finite)(pressure) < 0)
        throw new RangeError('Invalid magnitude estimate parameters');
    const { mu, re, J2, J22 } = earth;
    (0, profiles_mjs_1.validateMu)(mu);
    positive(re);
    (0, vectors_mjs_1.finite)(J2);
    (0, vectors_mjs_1.finite)(J22);
    const r = re + h, g = mu / r / r;
    const j2 = 1.5 * Math.abs(J2) * g * (re / r) ** 2, j22 = 6 * Math.abs(J22) * g * (re / r) ** 2, moon = tidalAccelerationScale(muMoon, r, dMoon), sun = tidalAccelerationScale(muSun, r, dSun);
    const srp = pressure * cr * areaToMass / 1000, drag = h <= profiles_mjs_1.constants.ATMOSPHERE.DENSITY.at(-1)[0] ? 500 * (0, forces_mjs_1.atmosphericDensity)(h, solar) * cd * areaToMass * (mu / r) : null;
    return { central: g, j2, j22, moon, sun, thirdBody: moon + sun, srp, drag };
}
function dragHeatProxy(h, speed) {
    positive(speed);
    const rho = (0, forces_mjs_1.atmosphericDensity)(h);
    return rho === 0 ? null : (0, vectors_mjs_1.finite)(Math.log10(rho) + 2 * Math.log10(speed));
}
function geoStationkeepingLesson(lon, phase, { eastWestMaximum = profiles_mjs_1.constants.LESSON.eastWestDvPerYear, moon = profiles_mjs_1.constants.LESSON.northSouthDv.moon, sun = profiles_mjs_1.constants.LESSON.northSouthDv.sun } = {}) {
    for (const x of [eastWestMaximum, moon, sun])
        if ((0, vectors_mjs_1.finite)(x) < 0)
            throw new RangeError('Negative budget');
    return { eastWest: eastWestMaximum * Math.abs(Math.sin(2 * ((0, vectors_mjs_1.finite)(lon) - (0, vectors_mjs_1.finite)(phase)))), moon, sun, northSouth: moon + sun };
}

},
"time/time.mjs":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.epochMilliseconds = epochMilliseconds;
exports.julianDate = julianDate;
exports.earthRotation = earthRotation;
const vectors_mjs_1 = require("../foundations/vectors.mjs");
const profiles_mjs_1 = require("../foundations/constants/profiles.mjs");
const T = profiles_mjs_1.constants.TIME, GMST_LINEAR = Number((profiles_mjs_1.constants.GMST[1] - 360).toFixed(11));
function epochMilliseconds(epoch) {
    if (typeof epoch === 'number')
        return (0, vectors_mjs_1.finite)(epoch, 'epoch milliseconds');
    if (epoch instanceof Date)
        return (0, vectors_mjs_1.finite)(epoch.getTime(), 'epoch milliseconds');
    if (typeof epoch !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?(?:Z|[+-]\d\d:\d\d)$/.test(epoch))
        throw new TypeError('Explicit ISO timestamp with UTC offset required');
    const [y, m, d, H, M, S] = epoch.match(/\d+/g).slice(0, 6).map(Number);
    const cal = new Date(0);
    cal.setUTCFullYear(y, m - 1, d);
    cal.setUTCHours(H, M, S, 0);
    if (cal.getUTCFullYear() !== y || cal.getUTCMonth() !== m - 1 || cal.getUTCDate() !== d || cal.getUTCHours() !== H || cal.getUTCMinutes() !== M || cal.getUTCSeconds() !== S)
        throw new RangeError('Invalid calendar date/time');
    return (0, vectors_mjs_1.finite)(Date.parse(epoch), 'epoch milliseconds');
}
function julianDate(epoch, dut1 = 0) {
    return (0, vectors_mjs_1.finite)(T.JD_UNIX_EPOCH + (epochMilliseconds(epoch) / 1000 + (0, vectors_mjs_1.finite)(dut1, 'UT1-UTC')) / T.DAY_S);
}
function earthRotation(epoch, dut1 = 0) {
    const ms = epochMilliseconds(epoch), dayMs = T.DAY_S * 1000;
    const days = Math.floor(ms / dayMs), fraction = (ms - days * dayMs) / dayMs + (0, vectors_mjs_1.finite)(dut1, 'UT1-UTC') / T.DAY_S;
    const d0 = days + T.JD_UNIX_EPOCH - T.JD_J2000, d = d0 + fraction;
    const c = d / T.DAYS_PER_CENTURY, k = profiles_mjs_1.constants.GMST;
    const deg = k[0] + 360 * ((fraction + d0 % 1) % 1) + GMST_LINEAR * d + k[2] * c * c + k[3] * c * c * c;
    const theta = (0, vectors_mjs_1.wrapPositive)((0, vectors_mjs_1.radians)(deg), vectors_mjs_1.TWO_PI);
    const rate = (0, vectors_mjs_1.radians)(k[1] + (2 * k[2] * c + 3 * k[3] * c * c) / T.DAYS_PER_CENTURY) / T.DAY_S;
    return { theta, rate: (0, vectors_mjs_1.finite)(rate), dut1 };
}

}};
        const cache=Object.create(null);
        function load(id){
            if(Object.hasOwn(cache,id))return cache[id].exports;
            if(!Object.hasOwn(modules,id))throw Error('Unknown canonical module '+id);
            const m={exports:{}};cache[id]=m;
            modules[id](m,m.exports,rel=>{
                if(!rel.startsWith('.'))throw Error('Nonrelative canonical dependency '+rel);
                const parts=id.split('/').slice(0,-1);
                for(const p of rel.split('/')){if(p==='..')parts.pop();else if(p!=='.')parts.push(p);}
                return load(parts.join('/'));
            });
            return m.exports;
        }
        return Object.freeze(load('index.mjs'));
    })();
    // END GENERATED CANONICAL MODULES
    const SOLVERS=canonical.TABLEAUS;
    const SOLVER_IDS=Object.freeze(Object.keys(SOLVERS));
    Object.defineProperty(OC,'Canonical',{value:canonical});

    // Problems with a tableau; empty when consistent (rows of a sum to c; b and bHat sum to 1).
    function validateTableau(t) {
        const problems = [];
        const sum = (row) => row.reduce((s, x) => s + x, 0);
        const close = (x, y) => Math.abs(x - y) <= 1e-13;
        const s = t.c.length;
        if (t.a.length !== s || t.b.length !== s || (t.bHat && t.bHat.length !== s)) problems.push('lengths of c, a, b, bHat differ');
        t.a.forEach((row, i) => {
            if (row.length !== i) problems.push(`row ${i} of a has ${row.length} entries, want ${i}`);
            if (!close(sum(row), t.c[i])) problems.push(`row ${i} of a sums to ${sum(row)}, c is ${t.c[i]}`);
        });
        if (!close(sum(t.b), 1)) problems.push(`b sums to ${sum(t.b)}`);
        if (t.bHat && !close(sum(t.bHat), 1)) problems.push(`bHat sums to ${sum(t.bHat)}`);
        if (!!t.bHat !== (t.errOrder !== null)) problems.push('bHat and errOrder disagree');
        if (t.fsal) {
            const last = t.a[s - 1];
            if (t.c[s - 1] !== 1 || !last.every((x, j) => close(x, t.b[j])) || t.b[s - 1] !== 0) problems.push('fsal set but the last stage is not the solution');
        }
        return problems;
    }
    for (const id of SOLVER_IDS) {
        const problems = validateTableau(SOLVERS[id]);
        if (problems.length) throw new Error(`solvers.js: solver ${id} is inconsistent: ${problems.join('; ')}`);
    }

    Object.assign(OC, { SOLVERS, SOLVER_IDS, validateTableau });
})(typeof window !== 'undefined' ? window : globalThis);

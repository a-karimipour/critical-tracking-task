// Critical tracking task: simulation core and theory.
// Used by index.html (browser) and test.js (Node). No dependencies.
//
// Controlled element (Jex, McDonnell and Phatak, 1966):  Yc(s) = lambda / (s - lambda)
//   x' = lambda * (x + u + d)
// x = displayed error, u = operator output, d = small disturbance.
// lambda rises during a trial; the trial ends when |x| > xLimit.
// The value of lambda at that moment is the critical instability lambda_c.

(function (root) {
  'use strict';

  // One step of the plant with zero-order hold on (u + d). Exact for constant lambda.
  function plantStep(x, u, d, lambda, dt) {
    const e = Math.exp(lambda * dt);
    return e * x + (e - 1) * (u + d);
  }

  // Seeded random numbers, so every check gives the same result.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- Theory ----------
  // Model operator: pure gain with time delay, u(t) = -K x(t - tau).
  // Closed loop: x' = a x - b x(t - tau), with a = lambda, b = lambda K.
  // Hayes (1950): for a > 0 the loop is stable iff b > a and tau*sqrt(b^2 - a^2) < acos(a/b).
  function hayesStable(a, b, tau) {
    if (!(b > a)) return false;
    return tau * Math.sqrt(b * b - a * a) < Math.acos(a / b);
  }

  // With b = lambda K, the condition gives a closed-form critical lambda for given K and tau:
  //   lambda_c(K, tau) = acos(1/K) / (tau * sqrt(K^2 - 1)),   K > 1.
  function lambdaCritical(K, tau) {
    if (!(K > 1)) return 0;
    return Math.acos(1 / K) / (tau * Math.sqrt(K * K - 1));
  }

  // Best possible operator of this type: lambda_c -> 1/tau as K -> 1+.
  // So a person who reaches lambda_c has an effective delay below 1/lambda_c.
  function delayUpperBound(lambdaC) {
    return 1 / lambdaC;
  }

  // ---------- Simulation with the model operator ----------
  // opts: K, tau, dt, lambda0, rate (lambda = lambda0 + rate t, or fixed if rate = 0),
  //       T (max time), xLimit, noise (disturbance std), seed, x0
  function simulateModel(opts) {
    const o = Object.assign({
      K: 2, tau: 0.15, dt: 0.001, lambda0: 1, rate: 0.1, T: 300,
      xLimit: 1, noise: 0.002, seed: 1, x0: 0, trace: false
    }, opts);
    const n = Math.max(0, Math.round(o.tau / o.dt));
    const buf = new Float64Array(n + 1);   // past x values for the delay
    let head = 0;
    const r = rng(o.seed);
    let x = o.x0, t = 0, lambda = o.lambda0, peak = 0;
    const tr = o.trace ? [] : null;
    const steps = Math.round(o.T / o.dt);
    for (let k = 0; k < steps; k++) {
      lambda = o.lambda0 + o.rate * t;
      buf[head] = x;
      const xDelayed = buf[(head + 1) % (n + 1)];  // value from n steps ago
      head = (head + 1) % (n + 1);
      const u = -o.K * xDelayed;
      const d = o.noise * (r() * 2 - 1) * Math.sqrt(3); // uniform, std = noise
      x = plantStep(x, u, d, lambda, o.dt);
      t += o.dt;
      peak = Math.max(peak, Math.abs(x));
      if (tr && k % 10 === 0) tr.push([t, lambda, x, u]);
      if (Math.abs(x) > o.xLimit) return { failed: true, t, lambda, peak, trace: tr };
    }
    return { failed: false, t, lambda, peak, trace: tr };
  }

  // Grows or decays at a fixed lambda? Compares the error size late in the run with early on.
  function growthRatio(K, tau, lambda, T) {
    const run = (dur) => simulateModel({ K, tau, lambda0: lambda, rate: 0, T: dur,
                                         noise: 0, x0: 0.01, xLimit: 1e9 });
    // Peak over the last part vs peak of a short run.
    const early = run(T * 0.2).peak;
    const late = simulateModel({ K, tau, lambda0: lambda, rate: 0, T, noise: 0, x0: 0.01,
                                 xLimit: 1e9, trace: true });
    const tail = late.trace.slice(Math.floor(late.trace.length * 0.8));
    const lateAbs = Math.max(...tail.map((p) => Math.abs(p[2])));
    return lateAbs / early;
  }

  const CTT = { plantStep, rng, hayesStable, lambdaCritical, delayUpperBound,
                simulateModel, growthRatio };
  if (typeof module !== 'undefined' && module.exports) module.exports = CTT;
  else root.CTT = CTT;
})(this);

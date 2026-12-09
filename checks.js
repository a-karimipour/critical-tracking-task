// Automatic checks: the simulation must agree with the theory.
// Run in Node:  node test.js      In the browser: "Run checks" button.

(function (root) {
  'use strict';
  const CTT = (typeof module !== 'undefined' && module.exports) ? require('./ctt.js') : root.CTT;

  function runChecks() {
    const results = [];
    const check = (name, pass, detail) => results.push({ name, pass: !!pass, detail });

    // 1. Plant alone (u = 0): x(t) = x0 exp(lambda t).
    {
      let x = 0.01; const lambda = 2, dt = 0.001;
      for (let k = 0; k < 1000; k++) x = CTT.plantStep(x, 0, 0, lambda, dt);
      const exact = 0.01 * Math.exp(2);
      const err = Math.abs(x - exact) / exact;
      check('Plant without control grows as exp(lambda t)', err < 1e-9,
            `relative error ${err.toExponential(2)}`);
    }

    // 2. Stability boundary of the delayed-gain operator (Hayes, 1950).
    //    Just below lambda_c the error must shrink; just above it must grow.
    const cases = [[1.5, 0.10], [2, 0.15], [3, 0.20], [1.2, 0.25]];
    for (const [K, tau] of cases) {
      const lc = CTT.lambdaCritical(K, tau);
      const below = CTT.growthRatio(K, tau, 0.9 * lc, 40);
      const above = CTT.growthRatio(K, tau, 1.1 * lc, 40);
      check(`Boundary K=${K}, tau=${tau}s: lambda_c=${lc.toFixed(2)} rad/s`,
            below < 1 && above > 1,
            `0.9 lambda_c: x ratio ${below.toExponential(2)} (must be < 1); ` +
            `1.1 lambda_c: x ratio ${above.toExponential(2)} (must be > 1)`);
    }

    // 3. Best operator of this type: lambda_c * tau -> 1 as K -> 1.
    {
      const tau = 0.15;
      const v = CTT.lambdaCritical(1.0001, tau) * tau;
      let decreasing = true, prev = Infinity;
      for (let K = 1.01; K < 10; K += 0.01) {
        const l = CTT.lambdaCritical(K, tau);
        if (l > prev) decreasing = false;
        prev = l;
      }
      check('Upper limit lambda_c * tau -> 1 (K -> 1)', Math.abs(v - 1) < 0.01 && decreasing,
            `lambda_c * tau = ${v.toFixed(4)} at K = 1.0001; lambda_c falls as K rises: ${decreasing}`);
    }

    // 4. Full task with a rising lambda: the model operator must lose control
    //    after lambda passes lambda_c, and not long after.
    for (const [K, tau] of [[2, 0.15], [1.5, 0.2]]) {
      const lc = CTT.lambdaCritical(K, tau);
      const run = CTT.simulateModel({ K, tau, lambda0: 0.5, rate: 0.05, noise: 0.002, seed: 7 });
      const ratio = run.lambda / lc;
      check(`Rising lambda, K=${K}, tau=${tau}s: fails just after lambda_c`,
            run.failed && ratio > 1 && ratio < 1.3,
            `failed at lambda = ${run.lambda.toFixed(2)} rad/s, theory ${lc.toFixed(2)} (ratio ${ratio.toFixed(3)})`);
    }

    return results;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { runChecks };
  else root.runChecks = runChecks;
})(this);

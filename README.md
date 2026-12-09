# Critical Tracking Task in the browser

A browser rebuild of the critical tracking task of Jex, McDonnell and Phatak (1966), built with AI coding tools, with automatic checks against the theory.

**Try it online: https://a-karimipour.github.io/critical-tracking-task/**

Or open `index.html` in a browser. No install, no server. Mouse, joystick or steering wheel (Gamepad API).

## The task
The controlled element is `Yc(s) = λ/(s − λ)`: an unstable first-order system. The operator keeps the error at zero, while λ rises slowly during the trial. When the error leaves the screen, the trial ends; λ at that moment is the critical instability λc.

## The theory behind the check
The classic operator model is a gain with a time delay, `u(t) = −K x(t − τ)`. The closed loop is then `x' = λx − λK x(t − τ)`. By Hayes (1950) it is stable only for

    λ < λc(K, τ) = arccos(1/K) / (τ √(K² − 1)),   K > 1,

and the best value over all K is `1/τ`. So a person who reaches λc has an effective delay below `1/λc`.

## Automatic checks (`node test.js`, or the "Run checks" button)
1. Without control, the plant grows exactly as `x0·exp(λt)`.
2. For four (K, τ) pairs, the simulated error shrinks at 0.9 λc and grows at 1.1 λc.
3. `λc·τ → 1` as `K → 1`, and λc falls as K rises.
4. With a rising λ, the model operator loses control just after λc (within 30%; the error needs time to grow).

If the formula for λc is made 20% wrong, 7 of the 8 checks fail.

The checks test the software against the theory, **not** against the human data in the 1966 paper.

## Choices not taken from the paper
Start value of λ, its rise rate, the screen limit, the input gain and the disturbance size are choices made for this demo. They are listed in the task settings, so they can be set to the values of a given study.

## Files
- `ctt.js`: plant, theory and model-operator simulation
- `checks.js`: the automatic checks
- `test.js`: runs the checks in Node
- `index.html`: the experiment page

## References
- Jex, H. R., McDonnell, J. D., & Phatak, A. V. (1966). A "critical" tracking task for manual control research. *IEEE Transactions on Human Factors in Electronics*, HFE-7(4), 138–145.
- Hayes, N. D. (1950). Roots of the transcendental equation associated with a certain difference-differential equation. *Journal of the London Mathematical Society*, 25, 226–232.

/**
 * Circular Particle Filter for direction estimation.
 *
 * Designed for indoor BLE environments where:
 *  - RSSI reflections create multimodal angle distributions
 *  - GPS is unreliable or unavailable
 *  - Compass heading has magnetic distortion from building materials
 *
 * Each particle is a hypothesized angle (0-360°) with a weight.
 * Observations (GPS bearing, RSSI+compass, UWB) update weights via
 * a von Mises likelihood, then particles are resampled.
 *
 * The output is the circular weighted mean of the surviving particles,
 * along with a confidence derived from the concentration of the
 * distribution (angular variance).
 */

export interface Particle {
  angle: number;   // 0-360
  weight: number;  // unnormalized
}

export interface ParticleFilterState {
  particles: Particle[];
  lastUpdate: number;  // epoch ms
}

export interface Observation {
  angle: number;          // observed bearing (0-360)
  concentration: number;  // von Mises κ — higher = tighter distribution
                          //   UWB:  20-50  (very tight)
                          //   GPS:   3-10  (moderate)
                          //   RSSI:  0.5-3 (broad, handles multimodal via multiple obs)
}

// --- Configuration ---
const NUM_PARTICLES = 120;
const DIFFUSION_SIGMA_STILL = 1.5;   // degrees — very little drift when still
const DIFFUSION_SIGMA_MOVING = 8.0;  // degrees — allow particles to explore when moving
const RESAMPLE_THRESHOLD = 0.5;      // effective sample ratio below which we resample
const MIN_WEIGHT = 1e-10;

// --- Core functions ---

/** Initialize a new particle set with uniform distribution */
export function createParticleFilter(): ParticleFilterState {
  const particles: Particle[] = [];
  const uniformWeight = 1 / NUM_PARTICLES;
  for (let i = 0; i < NUM_PARTICLES; i++) {
    particles.push({
      angle: (i / NUM_PARTICLES) * 360,
      weight: uniformWeight,
    });
  }
  return { particles, lastUpdate: Date.now() };
}

/**
 * Predict step: diffuse particles based on motion.
 * When stationary, particles barely move (prevents drift).
 * When moving, particles spread out to track changes.
 */
export function predict(
  state: ParticleFilterState,
  isStationary: boolean,
  dtMs: number
): void {
  // Scale diffusion by time elapsed (normalized to 1 second)
  const dtScale = Math.min(dtMs / 1000, 3); // cap at 3s worth of diffusion
  const sigma = isStationary ? DIFFUSION_SIGMA_STILL : DIFFUSION_SIGMA_MOVING;
  const scaledSigma = sigma * Math.sqrt(dtScale);

  for (const p of state.particles) {
    p.angle = (p.angle + gaussianRandom(0, scaledSigma) + 360) % 360;
  }
  state.lastUpdate = Date.now();
}

/**
 * Update step: incorporate one or more observations.
 * Uses von Mises distribution as the likelihood function,
 * which is the circular analog of a Gaussian.
 *
 * For multimodal indoor scenarios, pass multiple observations
 * (e.g., multiple RSSI peaks at different headings) — the
 * particle filter naturally handles this by weighting particles
 * near ANY of the observed angles.
 */
export function update(
  state: ParticleFilterState,
  observations: Observation[]
): void {
  if (observations.length === 0) return;

  for (const p of state.particles) {
    let logLikelihood = 0;
    for (const obs of observations) {
      // von Mises log-likelihood: κ * cos(θ - μ)
      // (we drop the normalization constant since it's the same for all particles)
      const diffRad = ((p.angle - obs.angle) * Math.PI) / 180;
      logLikelihood += obs.concentration * Math.cos(diffRad);
    }
    // Multiply into existing weight (in log space for stability)
    p.weight = Math.max(MIN_WEIGHT, p.weight * Math.exp(logLikelihood));
  }

  // Normalize weights
  normalizeWeights(state.particles);

  // Resample if effective sample size is too low
  const ess = effectiveSampleSize(state.particles);
  if (ess < NUM_PARTICLES * RESAMPLE_THRESHOLD) {
    resample(state);
  }
}

/**
 * Extract the estimated angle and confidence from the particle set.
 *
 * Uses circular mean (atan2 of mean sin/cos) for the angle.
 * Confidence is derived from the resultant length R (0-1):
 *   R ≈ 1 means all particles agree (high confidence)
 *   R ≈ 0 means particles are spread uniformly (no information)
 */
export function estimate(state: ParticleFilterState): { angle: number; confidence: number } {
  let sinSum = 0;
  let cosSum = 0;

  for (const p of state.particles) {
    const rad = (p.angle * Math.PI) / 180;
    sinSum += p.weight * Math.sin(rad);
    cosSum += p.weight * Math.cos(rad);
  }

  const angle = ((Math.atan2(sinSum, cosSum) * 180) / Math.PI + 360) % 360;
  const resultantLength = Math.sqrt(sinSum * sinSum + cosSum * cosSum);
  // Clamp confidence to [0, 1]
  const confidence = Math.min(1, Math.max(0, resultantLength));

  return { angle, confidence };
}

/**
 * Inject particles around a high-confidence observation.
 * Useful when a new strong signal appears (e.g., UWB lock)
 * and we want to quickly converge without waiting for
 * natural diffusion + resampling.
 */
export function inject(
  state: ParticleFilterState,
  angle: number,
  count: number,
  spread: number = 5 // degrees
): void {
  // Replace the lowest-weight particles
  const sorted = [...state.particles].sort((a, b) => a.weight - b.weight);
  const toReplace = Math.min(count, Math.floor(NUM_PARTICLES * 0.3)); // max 30%

  for (let i = 0; i < toReplace; i++) {
    const idx = state.particles.indexOf(sorted[i]);
    if (idx >= 0) {
      state.particles[idx].angle = (angle + gaussianRandom(0, spread) + 360) % 360;
      state.particles[idx].weight = 1 / NUM_PARTICLES; // neutral weight
    }
  }
  normalizeWeights(state.particles);
}

// --- Internal helpers ---

function normalizeWeights(particles: Particle[]): void {
  const total = particles.reduce((s, p) => s + p.weight, 0);
  if (total <= 0) {
    // Degenerate — reset to uniform
    const w = 1 / particles.length;
    for (const p of particles) p.weight = w;
    return;
  }
  for (const p of particles) {
    p.weight /= total;
  }
}

function effectiveSampleSize(particles: Particle[]): number {
  const sumSq = particles.reduce((s, p) => s + p.weight * p.weight, 0);
  return sumSq > 0 ? 1 / sumSq : 0;
}

/**
 * Systematic resampling — deterministic, low-variance resampling.
 * Better than multinomial resampling for particle filters.
 */
function resample(state: ParticleFilterState): void {
  const N = state.particles.length;
  const newParticles: Particle[] = [];
  const uniformWeight = 1 / N;

  // Build CDF
  const cdf: number[] = new Array(N);
  cdf[0] = state.particles[0].weight;
  for (let i = 1; i < N; i++) {
    cdf[i] = cdf[i - 1] + state.particles[i].weight;
  }

  // Systematic resampling with single random offset
  const u0 = Math.random() / N;
  let j = 0;
  for (let i = 0; i < N; i++) {
    const u = u0 + i / N;
    while (j < N - 1 && cdf[j] < u) j++;
    newParticles.push({
      angle: state.particles[j].angle,
      weight: uniformWeight,
    });
  }

  state.particles = newParticles;
}

/** Box-Muller transform for Gaussian random numbers */
function gaussianRandom(mean: number, stddev: number): number {
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1 || 1e-10)) * Math.cos(2 * Math.PI * u2);
  return mean + z * stddev;
}

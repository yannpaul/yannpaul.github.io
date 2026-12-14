// Onset (drum hit) detector running on the audio thread.
//
// Every sample is high-passed (to drop rumble/handling noise), then tracked by two
// envelopes: a "fast" peak follower (instant attack, ~10 ms release) and a "slow"
// running average (~250 ms). A hit is reported when the fast envelope crosses the
// threshold AND jumps well above the recent average, i.e. a sudden transient rather
// than a steady loud sound. Times are in AudioContext seconds (same clock as the
// metronome clicks), so they're accurate to the sample.

class OnsetProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.threshold = 0.05;
    this.ratio = 3;
    this.refractory = Math.round(0.09 * sampleRate);

    const rc = 1 / (2 * Math.PI * 120);
    this.hpA = rc / (rc + 1 / sampleRate);
    this.prevX = 0;
    this.prevY = 0;

    this.fast = 0;
    this.slow = 0;
    this.fastRel = Math.exp(-1 / (0.010 * sampleRate));
    this.slowCoef = Math.exp(-1 / (0.25 * sampleRate));

    this.sinceOnset = 1e9;
    this.pending = null;

    this.meterPeak = 0;
    this.meterCount = 0;
    this.meterInterval = Math.round(0.05 * sampleRate);

    this.port.onmessage = (e) => {
      if (typeof e.data.threshold === 'number') this.threshold = e.data.threshold;
    };
  }

  process(inputs, outputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;
    const x = input[0];
    const base = currentFrame;

    for (let i = 0; i < x.length; i++) {
      const y = this.hpA * (this.prevY + x[i] - this.prevX);
      this.prevX = x[i];
      this.prevY = y;
      const a = y < 0 ? -y : y;

      this.fast = a > this.fast ? a : this.fast * this.fastRel;
      const slowPrev = this.slow;
      this.slow = this.slowCoef * this.slow + (1 - this.slowCoef) * a;
      this.sinceOnset++;

      if (this.fast > this.meterPeak) this.meterPeak = this.fast;
      if (++this.meterCount >= this.meterInterval) {
        this.port.postMessage({ type: 'level', peak: this.meterPeak, t: (base + i) / sampleRate });
        this.meterPeak = 0;
        this.meterCount = 0;
      }

      if (this.pending) {
        if (this.fast > this.pending.peak) this.pending.peak = this.fast;
        if (--this.pending.remaining <= 0) {
          this.port.postMessage({ type: 'onset', t: this.pending.t, peak: this.pending.peak });
          this.pending = null;
        }
      }

      if (
        this.sinceOnset > this.refractory &&
        this.fast >= this.threshold &&
        this.fast > slowPrev * this.ratio
      ) {
        this.sinceOnset = 0;
        // Report after 15 ms so we can include the true peak of the hit.
        this.pending = { t: (base + i) / sampleRate, peak: this.fast, remaining: Math.round(0.015 * sampleRate) };
      }
    }

    const out = outputs[0];
    if (out) for (const ch of out) ch.fill(0);
    return true;
  }
}

registerProcessor('onset-processor', OnsetProcessor);

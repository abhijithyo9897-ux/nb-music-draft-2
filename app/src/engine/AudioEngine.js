/**
 * AudioEngine
 * Interfaces with the Web Audio API to capture microphone input
 * and perform Pitch Detection (Autocorrelation).
 */

export class AudioEngine {
  constructor() {
    this.audioContext = null;
    this.analyser = null;
    this.mediaStreamSource = null;
    this.buffer = new Float32Array(2048);
    this.isRunning = false;
  }

  async initialize() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      
      this.mediaStreamSource = this.audioContext.createMediaStreamSource(stream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 2048;
      
      this.mediaStreamSource.connect(this.analyser);
      this.isRunning = true;
      return true;
    } catch (err) {
      console.error("Error accessing microphone:", err);
      this.isRunning = false;
      return false;
    }
  }

  stop() {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.isRunning = false;
  }

  /**
   * Simple Autocorrelation Pitch Detection Algorithm
   * Returns the fundamental frequency (F0) in Hz, or -1 if no clear pitch is detected.
   */
  getPitch() {
    if (!this.isRunning || !this.analyser) return -1;

    this.analyser.getFloatTimeDomainData(this.buffer);
    
    return this.autoCorrelate(this.buffer, this.audioContext.sampleRate);
  }

  autoCorrelate(buf, sampleRate) {
    let SIZE = buf.length;
    let MAX_SAMPLES = Math.floor(SIZE/2);
    let best_offset = -1;
    let best_correlation = 0;
    let rms = 0;
    let foundGoodCorrelation = false;
    let correlations = new Array(MAX_SAMPLES);

    for (let i=0; i<SIZE; i++) {
      let val = buf[i];
      rms += val*val;
    }
    rms = Math.sqrt(rms/SIZE);
    
    // Not enough signal
    if (rms < 0.01) return -1;

    let lastCorrelation = 1;
    for (let offset = 0; offset < MAX_SAMPLES; offset++) {
      let correlation = 0;

      for (let i=0; i<MAX_SAMPLES; i++) {
        correlation += Math.abs((buf[i])-(buf[i+offset]));
      }
      correlation = 1 - (correlation/MAX_SAMPLES);
      correlations[offset] = correlation; // store it
      
      if ((correlation>0.9) && (correlation > lastCorrelation)) {
        foundGoodCorrelation = true;
        if (correlation > best_correlation) {
          best_correlation = correlation;
          best_offset = offset;
        }
      } else if (foundGoodCorrelation) {
        // short-circuit - we found a good correlation, then a bad one, so we found the peak
        let shift = (correlations[best_offset+1] - correlations[best_offset-1])/correlations[best_offset];  
        return sampleRate/(best_offset+(8*shift));
      }
      lastCorrelation = correlation;
    }
    
    if (best_correlation > 0.01) {
      return sampleRate/best_offset;
    }
    return -1;
  }
}

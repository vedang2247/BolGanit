const SAMPLE_RATE = 16000;
const NUM_CHANNELS = 1;
const BITS_PER_SAMPLE = 16;
const WAV_HEADER_BYTES = 44;
const SOFT_AMPLITUDE = 0.08 * 0x7fff;

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i += 1) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

/**
 * Generates a valid, gentle 16-bit mono PCM WAV Blob for offline demo playback
 * so `<audio>` controls work locally with zero network requests.
 */
export function createPlaceholderAudioBlob(
  freqHz = 330,
  durationSec = 1.2,
): Blob {
  const safeDuration = Math.max(0.1, durationSec);
  const safeFreq = Math.max(60, Math.min(2000, freqHz));
  const numSamples = Math.round(SAMPLE_RATE * safeDuration);
  const dataLength = numSamples * (BITS_PER_SAMPLE / 8);
  const buffer = new ArrayBuffer(WAV_HEADER_BYTES + dataLength);
  const view = new DataView(buffer);

  // RIFF chunk descriptor
  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeAscii(view, 8, 'WAVE');

  // fmt sub-chunk (PCM)
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, NUM_CHANNELS, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * NUM_CHANNELS * (BITS_PER_SAMPLE / 8), true);
  view.setUint16(32, NUM_CHANNELS * (BITS_PER_SAMPLE / 8), true);
  view.setUint16(34, BITS_PER_SAMPLE, true);

  // data sub-chunk
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataLength, true);

  // Smooth fade-in and fade-out prevents audible clicks when starting or stopping playback.
  const fadeSamples = Math.min(Math.floor(SAMPLE_RATE * 0.05), Math.floor(numSamples / 4));

  for (let i = 0; i < numSamples; i += 1) {
    let envelope = 1;
    if (i < fadeSamples) {
      envelope = i / fadeSamples;
    } else if (i >= numSamples - fadeSamples) {
      envelope = (numSamples - 1 - i) / fadeSamples;
    }

    const sample = Math.round(
      Math.sin((2 * Math.PI * safeFreq * i) / SAMPLE_RATE) * SOFT_AMPLITUDE * envelope,
    );
    view.setInt16(WAV_HEADER_BYTES + i * 2, sample, true);
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

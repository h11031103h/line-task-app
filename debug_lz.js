
import LZString from 'lz-string';

const hash = "NoXSA";
const decoded = LZString.decompressFromEncodedURIComponent(hash);
console.log('Decoded:', decoded);

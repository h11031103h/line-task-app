import LZString from 'lz-string';

/**
 * Encodes the task state object into a URL-friendly string.
 * Uses lz-string for compression to handle larger lists.
 * @param {Object} state 
 * @returns {string} Compressed string
 */
export const encodeState = (state) => {
  try {
    const json = JSON.stringify(state);
    return LZString.compressToEncodedURIComponent(json);
  } catch (error) {
    console.error("Failed to encode state:", error);
    return "";
  }
};

/**
 * Decodes the compressed string back into the task state object.
 * @param {string} compressed 
 * @returns {Object|null} The parsed state object or null if invalid
 */
export const decodeState = (compressed) => {
  try {
    if (!compressed) return null;
    const json = LZString.decompressFromEncodedURIComponent(compressed);
    return json ? JSON.parse(json) : null;
  } catch (error) {
    console.error("Failed to decode state:", error);
    return null;
  }
};

/**
 * Updates the browser's URL with the new state without reloading.
 * @param {Object} state 
 */
export const updateUrlState = (state) => {
  const hash = encodeState(state);
  window.history.replaceState(null, '', `#${hash}`);
};

/**
 * Reads the state from the current URL hash.
 * @returns {Object|null}
 */
export const getUrlState = () => {
  const hash = window.location.hash.slice(1); // Remove #
  return decodeState(hash);
};

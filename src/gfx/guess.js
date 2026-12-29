// Which picture quality to start with, from the name of the graphics card. Unknown cards start in the middle and are measured from there.
export function guess(gpu) {
  if (/SwiftShader|Basic Render|llvmpipe/i.test(gpu)) return 'lite';
  if (/GeForce (GT|GTS|G) ?\d|GeForce \d{3,4}(M|A| |$|\/)|GeForce MX ?1\d\d|GTX? (4|5|6)\d\d|\bNVS\b|Quadro (K|FX|NVS|[0-9]{3,4}\b)|Radeon (HD|R5|R7 2)|Intel.*HD Graphics/i.test(gpu)) return 'lite';
  if (/Mali|Adreno|PowerVR|Intel.*UHD Graphics/i.test(gpu)) return 'low';
  if (/RTX|GTX (9[78]|10[6-8]|16)\d*|Radeon RX|Radeon PRO W|Apple M\d (Pro|Max|Ultra)|Arc.*A7/i.test(gpu)) return 'ultra';
  return 'medium';
}

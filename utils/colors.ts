const hexToHsl = (hex: string) => {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
      r = parseInt("0x" + hex[1] + hex[1]);
      g = parseInt("0x" + hex[2] + hex[2]);
      b = parseInt("0x" + hex[3] + hex[3]);
  } else if (hex.length === 7) {
      r = parseInt("0x" + hex[1] + hex[2]);
      g = parseInt("0x" + hex[3] + hex[4]);
      b = parseInt("0x" + hex[5] + hex[6]);
  }
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
  }
  return [h * 360, s, l];
};

export const isCompatible = (color1: string, color2: string) => {
  const [h1, s1, l1] = hexToHsl(color1);
  const [h2, s2, l2] = hexToHsl(color2);

  const isNeutral1 = s1 < 0.15 || l1 < 0.15 || l1 > 0.85;
  const isNeutral2 = s2 < 0.15 || l2 < 0.15 || l2 > 0.85;
  if (isNeutral1 || isNeutral2) return true;

  const diff = Math.abs(h1 - h2);
  const hueDiff = Math.min(diff, 360 - diff);

  return hueDiff < 45 || (hueDiff > 160 && hueDiff < 200) || (hueDiff > 100 && hueDiff < 140); 
};


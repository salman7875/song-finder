const hamming = (n: number, points: number): number => {
  return 0.54 - 0.46 * Math.cos((2 * Math.PI * n) / (points - 1));
}

export { hamming }
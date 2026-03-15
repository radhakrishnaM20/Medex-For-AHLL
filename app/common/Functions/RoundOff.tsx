export const formatDecimal = (
  value: number | string | null | undefined,
  digits: number = 2,
  asString: boolean = true
): number | string => {

  const num = Number(value || 0);

  if (asString) {
    return num.toFixed(digits);
  }

  return Number(num.toFixed(digits));
};
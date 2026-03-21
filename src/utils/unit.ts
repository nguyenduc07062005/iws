export type Unit = "c" | "f";

export function toDisplayTemp(tempC: number, unit: Unit) {
  if (unit === "f") {
    return Math.round((tempC * 9) / 5 + 32);
  }

  return Math.round(tempC);
}

export function unitSuffix(unit: Unit) {
  return unit === "f" ? "\u00B0F" : "\u00B0C";
}

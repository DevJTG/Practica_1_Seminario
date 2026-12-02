const D1 = 2; 
const D2 = 6; 

export const BusinessRules = {
  ALERT_THRESHOLD_PERCENT: 70 + D1,
  MAX_EXPENSE_AMOUNT: (D2 + 1) * 100,
  CATEGORIES: ["Comida", "Transporte", "Educación", "Ocio", "Salud"], // cámbialas por las tuyas
} as const;

export type Category = (typeof BusinessRules.CATEGORIES)[number];

export function isCategory(value: string): value is Category {
  return (BusinessRules.CATEGORIES as readonly string[]).includes(value);
}
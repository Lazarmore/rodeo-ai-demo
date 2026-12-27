// The RODEO+ calculation. The page's calculator and the assistant's check_plus_value tool both run this file,
// so they cannot give two different answers.

export const PRICE = { monthlyEur: 7.99, yearlyEur: 79 };
const DISCOUNT = 0.2, CLOTHING = 0.15, FREE_EVERY = 5;
const eur = n => Math.round(n * 100) / 100;

// Is RODEO+ worth it for this person? One year, from their own numbers, compared with both prices.
export function plusValue({ paidEventsPerMonth, averagePriceEur, clothingPerYearEur = 0 }) {
  const events = Math.round(paidEventsPerMonth * 12);
  const free = Math.floor(events / FREE_EVERY);
  const without = events * averagePriceEur;
  const saved = without - (events - free) * averagePriceEur * (1 - DISCOUNT) + clothingPerYearEur * CLOTHING;
  return {
    paidEventsPerYear: events,
    freeEventsPerYear: free,
    savedPerYearEur: eur(saved),
    netWithMonthlyPlanEur: eur(saved - PRICE.monthlyEur * 12),
    netWithYearlyPlanEur: eur(saved - PRICE.yearlyEur),
    worthItOnMoneyAlone: saved > PRICE.yearlyEur,
    assumptions: 'The 20% discount applies to the four paid events and every fifth is free. Early sign-up, double reward points and partner discounts are not counted.',
    source: 'https://www.rodeoclub.eu/plus',
  };
}

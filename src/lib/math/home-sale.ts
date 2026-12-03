/**
 * Home sale net proceeds. Cash in hand = sale price − mortgage payoff − other
 * liens − agent commissions − seller closing costs − transfer tax − repairs and
 * concessions. Optional federal tax estimate under IRC §121: gain = sale price
 * − selling costs − (purchase price + improvements); up to $250,000 ($500,000
 * married filing jointly) is excluded when the home was the owner's main home
 * for 2 of the last 5 years; the remainder is taxed at the long-term capital
 * gains rate the user enters (0/15/20%). NIIT (3.8%), state tax and
 * depreciation recapture are not modelled.
 */
export interface HomeSaleInput {
  salePrice: number;
  mortgagePayoff: number;
  otherLiens: number;
  commissionPct: number;
  closingCostPct: number;
  transferTaxPct: number;
  repairsAndConcessions: number;
  purchasePrice: number;
  improvements: number;
  /** true → apply the §121 exclusion */
  mainHome: boolean;
  joint: boolean;
  gainTaxPct: number;
}

export interface HomeSaleResult {
  commission: number;
  closingCosts: number;
  transferTax: number;
  totalSellingCosts: number;
  netBeforeTax: number;
  gain: number;
  exclusion: number;
  taxableGain: number;
  tax: number;
  netAfterTax: number;
  /** selling costs as % of price */
  costPct: number;
}

export const EXCLUSION = { single: 250_000, joint: 500_000 };

export function homeSale(i: HomeSaleInput): HomeSaleResult {
  const price = Math.max(0, i.salePrice);
  const commission = (price * Math.max(0, i.commissionPct)) / 100;
  const closingCosts = (price * Math.max(0, i.closingCostPct)) / 100;
  const transferTax = (price * Math.max(0, i.transferTaxPct)) / 100;
  const other = Math.max(0, i.repairsAndConcessions);
  const totalSellingCosts = commission + closingCosts + transferTax + other;
  const netBeforeTax = price - Math.max(0, i.mortgagePayoff) - Math.max(0, i.otherLiens) - totalSellingCosts;
  const gain = price - totalSellingCosts - (Math.max(0, i.purchasePrice) + Math.max(0, i.improvements));
  const exclusion = i.mainHome ? (i.joint ? EXCLUSION.joint : EXCLUSION.single) : 0;
  const taxableGain = Math.max(0, gain - exclusion);
  const tax = (taxableGain * Math.max(0, i.gainTaxPct)) / 100;
  return {
    commission,
    closingCosts,
    transferTax,
    totalSellingCosts,
    netBeforeTax,
    gain,
    exclusion,
    taxableGain,
    tax,
    netAfterTax: netBeforeTax - tax,
    costPct: price > 0 ? (totalSellingCosts / price) * 100 : 0,
  };
}

import type { Paise, QuotationCharges } from '@/types';

export interface QuotationTotals {
  grossChargesPaise: Paise;
  discountPaise: Paise;
  subtotalBeforeTaxPaise: Paise;
  taxRatePct: number;
  taxAmountPaise: Paise;
  totalAmountPaise: Paise;
  remainingAfterAdvance: (advancePaise: Paise) => Paise;
}

/**
 * Deterministic quotation pricing engine using integer paise.
 * Sample fixture check (LEO-MOVE-0042):
 * Packing ₹6,500 + Transport ₹12,000 + Loading/Unloading ₹4,000 + Unpacking ₹2,000
 * − Discount ₹500 = Subtotal ₹24,000 before demonstration taxes.
 */
export function calculateQuotationTotals(charges: QuotationCharges): QuotationTotals {
  const grossChargesPaise = Math.round(
    (charges.baseMovingPaise || 0) +
      (charges.transportPaise || 0) +
      (charges.packingPaise || 0) +
      (charges.loadingUnloadingPaise || 0) +
      (charges.unpackingPaise || 0) +
      (charges.disassemblyAssemblyPaise || 0) +
      (charges.accessSurchargePaise || 0) +
      (charges.storagePaise || 0) +
      (charges.additionalServicesPaise || 0)
  );

  const discountPaise = Math.min(grossChargesPaise, Math.max(0, Math.round(charges.discountPaise || 0)));
  const subtotalBeforeTaxPaise = grossChargesPaise - discountPaise;
  const taxRatePct = Math.max(0, charges.taxRatePct || 0);
  const taxAmountPaise = Math.round((subtotalBeforeTaxPaise * taxRatePct) / 100);
  const totalAmountPaise = subtotalBeforeTaxPaise + taxAmountPaise;

  return {
    grossChargesPaise,
    discountPaise,
    subtotalBeforeTaxPaise,
    taxRatePct,
    taxAmountPaise,
    totalAmountPaise,
    remainingAfterAdvance: (advancePaise: Paise) => Math.max(0, totalAmountPaise - Math.round(advancePaise)),
  };
}

export interface MoveProfitabilitySummary {
  revenuePaise: Paise;
  directCostsPaise: Paise;
  grossContributionPaise: Paise;
  marginPct: number;
}

export function calculateMoveProfitability(
  netRecognisedRevenuePaise: Paise,
  eligibleDirectCostsPaise: Paise
): MoveProfitabilitySummary {
  const revenuePaise = Math.round(netRecognisedRevenuePaise);
  const directCostsPaise = Math.round(eligibleDirectCostsPaise);
  const grossContributionPaise = revenuePaise - directCostsPaise;
  const marginPct = revenuePaise > 0 ? Number(((grossContributionPaise / revenuePaise) * 100).toFixed(1)) : 0;
  return { revenuePaise, directCostsPaise, grossContributionPaise, marginPct };
}

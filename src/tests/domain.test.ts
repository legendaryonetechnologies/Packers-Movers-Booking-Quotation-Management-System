import { describe, it, expect } from 'vitest';
import { calculateQuotationTotals, calculateMoveProfitability } from '@/domain/pricing/calculator';
import { calculateItemVolumeM3, calculateSurveyVolume, estimatePackingMaterials } from '@/domain/measurements/volume';
import { checkResourceConflict } from '@/domain/scheduling/conflicts';
import { rupeesToPaise } from '@/utils/format';
import type { ResourceAssignment, SurveyInventoryItem } from '@/types';

describe('Quotation Pricing Engine (LEO-MOVE-0042 Fixture)', () => {
  it('computes exact subtotal, demo tax, and balance after advance in integer paise', () => {
    const totals = calculateQuotationTotals({
      baseMovingPaise: 0,
      packingPaise: rupeesToPaise(6500),
      transportPaise: rupeesToPaise(12000),
      loadingUnloadingPaise: rupeesToPaise(4000),
      unpackingPaise: rupeesToPaise(2000),
      disassemblyAssemblyPaise: 0,
      accessSurchargePaise: 0,
      storagePaise: 0,
      additionalServicesPaise: 0,
      discountPaise: rupeesToPaise(500),
      taxRatePct: 18,
    });

    expect(totals.grossChargesPaise).toBe(2450000); // ₹24,500
    expect(totals.discountPaise).toBe(50000); // ₹500
    expect(totals.subtotalBeforeTaxPaise).toBe(2400000); // ₹24,000
    expect(totals.taxAmountPaise).toBe(432000); // ₹4,320 (18%)
    expect(totals.totalAmountPaise).toBe(2832000); // ₹28,320
    expect(totals.remainingAfterAdvance(rupeesToPaise(5000))).toBe(2332000); // ₹23,320 incl. tax
  });

  it('caps discount so subtotal never becomes negative', () => {
    const totals = calculateQuotationTotals({
      baseMovingPaise: rupeesToPaise(1000),
      transportPaise: 0,
      packingPaise: 0,
      loadingUnloadingPaise: 0,
      unpackingPaise: 0,
      disassemblyAssemblyPaise: 0,
      accessSurchargePaise: 0,
      storagePaise: 0,
      additionalServicesPaise: 0,
      discountPaise: rupeesToPaise(5000),
      taxRatePct: 0,
    });
    expect(totals.subtotalBeforeTaxPaise).toBe(0);
  });

  it('calculates move profitability and margin accurately', () => {
    const prof = calculateMoveProfitability(rupeesToPaise(24000), rupeesToPaise(16800));
    expect(prof.grossContributionPaise).toBe(rupeesToPaise(7200));
    expect(prof.marginPct).toBe(30);
  });
});

describe('Volume & Packing Material Estimation Engine', () => {
  it('calculates rectangular item volume in m³', () => {
    expect(calculateItemVolumeM3(200, 100, 50, 2)).toBe(2);
  });

  it('prevents double counting excluded items and carton-content-only items', () => {
    const items: SurveyInventoryItem[] = [
      { id: '1', room: 'Living Room', name: 'Sofa', quantity: 1, lengthCm: 200, widthCm: 100, heightCm: 100, weightKg: 60, volumeM3: 2, fragile: false, condition: 'Good', packingRequired: true, disassemblyRequired: false },
      { id: '2', room: 'Kitchen', name: 'Plates (inside carton)', quantity: 12, lengthCm: 30, widthCm: 30, heightCm: 10, weightKg: 5, volumeM3: 0.1, fragile: true, condition: 'Good', packingRequired: true, disassemblyRequired: false, isCartonContentOnly: true },
      { id: '3', room: 'Bedroom', name: 'Excluded Old Shelf', quantity: 1, lengthCm: 100, widthCm: 50, heightCm: 100, weightKg: 30, volumeM3: 0.5, fragile: false, condition: 'Good', packingRequired: false, disassemblyRequired: false, excluded: true },
    ];
    const summary = calculateSurveyVolume(items, 15);
    expect(summary.eligibleItemCount).toBe(1);
    expect(summary.cartonContentOnlyCount).toBe(12);
    expect(summary.excludedItemCount).toBe(1);
    expect(summary.unpackedVolumeM3).toBe(2);
    expect(summary.packedVolumeM3).toBe(2.3);
  });

  it('estimates packing cartons and material costs', () => {
    const est = estimatePackingMaterials(18, 3, 10);
    expect(est.totalCartons).toBeGreaterThan(20);
    expect(est.totalCostPaise).toBeGreaterThan(0);
  });
});

describe('Resource Scheduling Conflict Detection', () => {
  const existing: ResourceAssignment[] = [
    {
      id: 'ra_1',
      bookingId: 'bk_1',
      bookingNumber: 'LEO-MOVE-0042',
      resourceType: 'crew',
      resourceId: 'crew_3',
      resourceCode: 'LEO-TEAM-003',
      resourceName: 'Team 003',
      activityType: 'Packing',
      startDate: '2026-12-28',
      endDate: '2026-12-29',
      status: 'Scheduled',
      branchId: 'br_erode',
      createdAt: '',
      updatedAt: '',
    },
  ];

  it('detects overlapping crew assignment on same dates', () => {
    const res = checkResourceConflict(existing, 'crew', 'crew_3', '2026-12-29', '2026-12-30');
    expect(res.hasConflict).toBe(true);
    expect(res.conflictingAssignments[0].bookingNumber).toBe('LEO-MOVE-0042');
  });

  it('allows assignment on non-overlapping dates', () => {
    const res = checkResourceConflict(existing, 'crew', 'crew_3', '2026-12-30', '2026-12-31');
    expect(res.hasConflict).toBe(false);
  });

  it('ignores self-booking when updating', () => {
    const res = checkResourceConflict(existing, 'crew', 'crew_3', '2026-12-28', '2026-12-29', 'bk_1');
    expect(res.hasConflict).toBe(false);
  });
});

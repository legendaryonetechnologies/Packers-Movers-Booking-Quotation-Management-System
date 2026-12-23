import type { SurveyInventoryItem } from '@/types';

export type DimensionUnit = 'cm' | 'm' | 'in' | 'ft';

const TO_CM: Record<DimensionUnit, number> = {
  cm: 1,
  m: 100,
  in: 2.54,
  ft: 30.48,
};

export function toCentimetres(value: number, unit: DimensionUnit): number {
  return value * TO_CM[unit];
}

export function m3ToCft(m3: number): number {
  return Number((m3 * 35.3147).toFixed(2));
}

export function calculateItemVolumeM3(
  lengthCm: number,
  widthCm: number,
  heightCm: number,
  quantity: number
): number {
  if (lengthCm <= 0 || widthCm <= 0 || heightCm <= 0 || quantity <= 0) return 0;
  const vol = (lengthCm * widthCm * heightCm * quantity) / 1_000_000;
  return Number(vol.toFixed(3));
}

export interface VolumeSummary {
  eligibleItemCount: number;
  excludedItemCount: number;
  cartonContentOnlyCount: number;
  unmeasuredItemCount: number;
  unpackedVolumeM3: number;
  packedVolumeM3: number;
  packedVolumeCft: number;
  recordedWeightKg: number;
  recommendedVehicleCategory: string;
  recommendedCrewSize: number;
  roomBreakdown: Array<{ room: string; itemCount: number; volumeM3: number; weightKg: number }>;
}

/**
 * Computes cargo volume while preventing double counting of excluded items
 * or items flagged as already inside packed cartons (`isCartonContentOnly`).
 */
export function calculateSurveyVolume(
  items: SurveyInventoryItem[],
  packingAllowancePct = 15
): VolumeSummary {
  let eligibleItemCount = 0;
  let excludedItemCount = 0;
  let cartonContentOnlyCount = 0;
  let unmeasuredItemCount = 0;
  let unpackedVolumeM3 = 0;
  let recordedWeightKg = 0;

  const roomMap = new Map<string, { itemCount: number; volumeM3: number; weightKg: number }>();

  for (const item of items) {
    if (item.excluded) {
      excludedItemCount += item.quantity;
      continue;
    }
    if (item.isCartonContentOnly) {
      cartonContentOnlyCount += item.quantity;
      continue;
    }

    eligibleItemCount += item.quantity;
    const vol = item.volumeM3 > 0
      ? item.volumeM3
      : calculateItemVolumeM3(item.lengthCm, item.widthCm, item.heightCm, item.quantity);

    if (vol <= 0) {
      unmeasuredItemCount += 1;
    }

    const wt = Math.max(0, item.weightKg) * Math.max(1, item.quantity);
    unpackedVolumeM3 += vol;
    recordedWeightKg += wt;

    const current = roomMap.get(item.room) ?? { itemCount: 0, volumeM3: 0, weightKg: 0 };
    current.itemCount += item.quantity;
    current.volumeM3 = Number((current.volumeM3 + vol).toFixed(3));
    current.weightKg = Math.round(current.weightKg + wt);
    roomMap.set(item.room, current);
  }

  unpackedVolumeM3 = Number(unpackedVolumeM3.toFixed(2));
  const allowanceFactor = 1 + Math.max(0, packingAllowancePct) / 100;
  const packedVolumeM3 = Number((unpackedVolumeM3 * allowanceFactor).toFixed(2));

  let recommendedVehicleCategory = 'Mini Truck';
  let recommendedCrewSize = 3;
  if (packedVolumeM3 > 32) {
    recommendedVehicleCategory = 'Container Vehicle';
    recommendedCrewSize = 7;
  } else if (packedVolumeM3 > 22) {
    recommendedVehicleCategory = 'Large Moving Truck';
    recommendedCrewSize = 6;
  } else if (packedVolumeM3 > 12) {
    recommendedVehicleCategory = 'Medium Moving Truck';
    recommendedCrewSize = 4;
  } else if (packedVolumeM3 > 6) {
    recommendedVehicleCategory = 'Small Moving Van';
    recommendedCrewSize = 3;
  }

  return {
    eligibleItemCount,
    excludedItemCount,
    cartonContentOnlyCount,
    unmeasuredItemCount,
    unpackedVolumeM3,
    packedVolumeM3,
    packedVolumeCft: m3ToCft(packedVolumeM3),
    recordedWeightKg: Math.round(recordedWeightKg),
    recommendedVehicleCategory,
    recommendedCrewSize,
    roomBreakdown: Array.from(roomMap.entries()).map(([room, data]) => ({ room, ...data })),
  };
}

export interface MaterialEstimateLine {
  name: string;
  category: string;
  estimatedQty: number;
  unit: string;
  unitCostPaise: number;
  estimatedCostPaise: number;
}

export function estimatePackingMaterials(
  packedVolumeM3: number,
  fragileItemCount: number,
  contingencyPct = 10
): { lines: MaterialEstimateLine[]; totalCartons: number; totalCostPaise: number } {
  const factor = 1 + Math.max(0, contingencyPct) / 100;
  const baseCartons = Math.max(4, Math.round(packedVolumeM3 * 2.1 * factor));
  const smallCartons = Math.max(2, Math.round(baseCartons * 0.35));
  const mediumCartons = Math.max(2, Math.round(baseCartons * 0.45));
  const largeCartons = Math.max(1, Math.round(baseCartons * 0.2));
  const bubbleWrapRolls = Math.max(1, Math.ceil((packedVolumeM3 * 0.3 + fragileItemCount * 0.25) * factor));
  const stretchFilmRolls = Math.max(1, Math.ceil(packedVolumeM3 * 0.2 * factor));
  const foamSheets = Math.max(2, Math.ceil((fragileItemCount * 2 + packedVolumeM3 * 0.5) * factor));
  const tapeRolls = Math.max(2, Math.ceil(baseCartons * 0.25));
  const labels = baseCartons * 2;
  const blankets = Math.max(4, Math.ceil(packedVolumeM3 * 0.6));

  const lines: MaterialEstimateLine[] = [
    { name: 'Small Cartons (12×12×12")', category: 'Small Cartons', estimatedQty: smallCartons, unit: 'nos', unitCostPaise: 4500, estimatedCostPaise: smallCartons * 4500 },
    { name: 'Medium Cartons (18×14×14")', category: 'Medium Cartons', estimatedQty: mediumCartons, unit: 'nos', unitCostPaise: 7500, estimatedCostPaise: mediumCartons * 7500 },
    { name: 'Large Cartons (24×18×18")', category: 'Large Cartons', estimatedQty: largeCartons, unit: 'nos', unitCostPaise: 11000, estimatedCostPaise: largeCartons * 11000 },
    { name: 'Bubble Wrap Roll (1m × 50m)', category: 'Bubble Wrap', estimatedQty: bubbleWrapRolls, unit: 'rolls', unitCostPaise: 32000, estimatedCostPaise: bubbleWrapRolls * 32000 },
    { name: 'Stretch Film Roll', category: 'Stretch Film', estimatedQty: stretchFilmRolls, unit: 'rolls', unitCostPaise: 24000, estimatedCostPaise: stretchFilmRolls * 24000 },
    { name: 'EPE Foam Sheets', category: 'Foam Sheets', estimatedQty: foamSheets, unit: 'sheets', unitCostPaise: 4500, estimatedCostPaise: foamSheets * 4500 },
    { name: 'Adhesive Tape (2" × 65m)', category: 'Adhesive Tape', estimatedQty: tapeRolls, unit: 'rolls', unitCostPaise: 5500, estimatedCostPaise: tapeRolls * 5500 },
    { name: 'Carton Labels', category: 'Labels', estimatedQty: labels, unit: 'pcs', unitCostPaise: 500, estimatedCostPaise: labels * 500 },
    { name: 'Protective Blankets (Reusable)', category: 'Protective Blankets', estimatedQty: blankets, unit: 'nos', unitCostPaise: 0, estimatedCostPaise: 0 },
  ];

  const totalCostPaise = lines.reduce((sum, l) => sum + l.estimatedCostPaise, 0);
  return {
    lines,
    totalCartons: smallCartons + mediumCartons + largeCartons,
    totalCostPaise,
  };
}

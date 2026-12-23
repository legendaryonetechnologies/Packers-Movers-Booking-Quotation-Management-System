import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Plus, Trash2, Box, Layers, Truck, UsersRound } from 'lucide-react';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { calculateSurveyVolume, calculateItemVolumeM3, estimatePackingMaterials } from '@/domain/measurements/volume';
import { formatDate, formatINR, generateId } from '@/utils/format';
import type { PreMoveSurvey, SurveyInventoryItem } from '@/types';

const ROOMS = ['Living Room', 'Bedroom', 'Kitchen', 'Dining Room', 'Study Room', 'Office', 'Balcony', 'Storage Room'];

export function SurveysPage({ defaultTab = 'list' }: { defaultTab?: 'list' | 'inventory' | 'volume' | 'materials' }) {
  const surveys = useLiveQuery(() => db.surveys.toArray(), []) ?? [];
  const itemMaster = useLiveQuery(() => db.itemMaster.toArray(), []) ?? [];
  const [activeSurvey, setActiveSurvey] = useState<PreMoveSurvey | null>(null);
  const [selectedRoom, setSelectedRoom] = useState('Living Room');
  const [selectedItemId, setSelectedItemId] = useState('itm_1');
  const [qty, setQty] = useState(1);

  const effectiveSurvey = activeSurvey ?? surveys[0] ?? null;

  const volumeSummary = useMemo(
    () => (effectiveSurvey ? calculateSurveyVolume(effectiveSurvey.items, effectiveSurvey.packingAllowancePct) : null),
    [effectiveSurvey]
  );

  const matEstimate = useMemo(
    () =>
      volumeSummary && effectiveSurvey
        ? estimatePackingMaterials(
            volumeSummary.packedVolumeM3,
            effectiveSurvey.items.filter((i) => i.fragile && !i.excluded).length
          )
        : null,
    [volumeSummary, effectiveSurvey]
  );

  const addItemToSurvey = async () => {
    if (!effectiveSurvey) return;
    const master = itemMaster.find((m) => m.id === selectedItemId);
    if (!master) return;
    const newItem: SurveyInventoryItem = {
      id: generateId('si'),
      room: selectedRoom,
      itemMasterId: master.id,
      name: master.name,
      quantity: Math.max(1, qty),
      lengthCm: master.lengthCm,
      widthCm: master.widthCm,
      heightCm: master.heightCm,
      weightKg: master.defaultWeightKg,
      volumeM3: calculateItemVolumeM3(master.lengthCm, master.widthCm, master.heightCm, Math.max(1, qty)),
      fragile: master.fragile,
      condition: 'Good',
      packingRequired: true,
      disassemblyRequired: master.disassemblyRequired,
    };
    const nextItems = [...effectiveSurvey.items, newItem];
    const vol = calculateSurveyVolume(nextItems, effectiveSurvey.packingAllowancePct);
    const updated: PreMoveSurvey = {
      ...effectiveSurvey,
      items: nextItems,
      unpackedVolumeM3: vol.unpackedVolumeM3,
      packedVolumeM3: vol.packedVolumeM3,
      estimatedWeightKg: vol.recordedWeightKg,
      recommendedCrewSize: vol.recommendedCrewSize,
      recommendedVehicleCategory: vol.recommendedVehicleCategory,
      updatedAt: new Date().toISOString(),
    };
    await db.surveys.put(updated);
    setActiveSurvey(updated);
    toast.success(`Added ${qty}× ${master.name} to ${selectedRoom}`);
  };

  const removeItem = async (itemId: string) => {
    if (!effectiveSurvey) return;
    const nextItems = effectiveSurvey.items.filter((i) => i.id !== itemId);
    const vol = calculateSurveyVolume(nextItems, effectiveSurvey.packingAllowancePct);
    const updated: PreMoveSurvey = {
      ...effectiveSurvey,
      items: nextItems,
      unpackedVolumeM3: vol.unpackedVolumeM3,
      packedVolumeM3: vol.packedVolumeM3,
      estimatedWeightKg: vol.recordedWeightKg,
      updatedAt: new Date().toISOString(),
    };
    await db.surveys.put(updated);
    setActiveSurvey(updated);
  };

  const titleMap = {
    list: 'Pre-Move Surveys',
    inventory: 'Room-wise Household Inventory',
    volume: 'Volume & Cargo Estimation',
    materials: 'Packing Material Estimation',
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={titleMap[defaultTab]}
        subtitle="Inspect origin/destination accessibility, build room-wise inventories, and compute packed cargo volume & material estimates."
      />

      {defaultTab === 'list' && (
        <DataTable
          data={surveys}
          searchKeys={['surveyNumber', 'customerName', 'originCity', 'destinationCity']}
          statusFilterKey="status"
          statusOptions={['Draft', 'Completed', 'Converted to Quotation']}
          onRowClick={(s) => setActiveSurvey(s)}
          exportFilename="leo-surveys.csv"
          columns={[
            { key: 'num', header: 'Survey #', exportValue: (r) => r.surveyNumber, render: (r) => <span className="font-semibold text-primary">{r.surveyNumber}</span> },
            { key: 'cust', header: 'Customer', exportValue: (r) => r.customerName, render: (r) => r.customerName },
            { key: 'route', header: 'Route', render: (r) => `${r.originCity} → ${r.destinationCity}` },
            { key: 'date', header: 'Move Date', render: (r) => formatDate(r.moveDate) },
            { key: 'vol', header: 'Packed Vol.', exportValue: (r) => r.packedVolumeM3, render: (r) => <span className="tabular-nums font-medium">{r.packedVolumeM3} m³</span> },
            { key: 'ctn', header: 'Est. Cartons', render: (r) => r.estimatedCartons },
            { key: 'veh', header: 'Proposed Vehicle', render: (r) => <span className="text-xs">{r.recommendedVehicleCategory}</span> },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      )}

      {(defaultTab !== 'list' || effectiveSurvey) && effectiveSurvey && volumeSummary && matEstimate && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Interactive Room-wise Inventory Builder */}
          <div className="lg:col-span-2 rounded-lg border border-border bg-card shadow-card overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-base font-bold text-foreground">
                  {effectiveSurvey.surveyNumber} — {effectiveSurvey.customerName}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {effectiveSurvey.originCity} → {effectiveSurvey.destinationCity} · {effectiveSurvey.originAccess.propertyType} (Floor {effectiveSurvey.originAccess.floorNumber}, Lift: {effectiveSurvey.originAccess.liftAvailable ? 'Yes' : 'No'})
                </p>
              </div>
              <select
                value={effectiveSurvey.id}
                onChange={(e) => setActiveSurvey(surveys.find((s) => s.id === e.target.value) ?? null)}
                className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium"
                aria-label="Select survey"
              >
                {surveys.map((s) => (
                  <option key={s.id} value={s.id}>{s.surveyNumber} — {s.customerName}</option>
                ))}
              </select>
            </div>

            {/* Add Item Bar */}
            <div className="p-3.5 bg-surface/40 border-b border-border flex flex-wrap items-end gap-2 text-xs">
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">Room</label>
                <select value={selectedRoom} onChange={(e) => setSelectedRoom(e.target.value)} className="rounded-md border border-border bg-background px-2.5 py-1.5">
                  {ROOMS.map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div className="flex-1 min-w-[160px]">
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">Household Item</label>
                <select value={selectedItemId} onChange={(e) => setSelectedItemId(e.target.value)} className="w-full rounded-md border border-border bg-background px-2.5 py-1.5">
                  {itemMaster.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.defaultVolumeM3} m³)</option>)}
                </select>
              </div>
              <div className="w-16">
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">Qty</label>
                <input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value) || 1)} className="w-full rounded-md border border-border bg-background px-2 py-1.5" />
              </div>
              <button type="button" onClick={addItemToSurvey} className="inline-flex items-center gap-1 rounded-md bg-primary hover:bg-primary-hover text-white px-3 py-1.5 font-semibold">
                <Plus className="h-3.5 w-3.5" /> Add Item
              </button>
            </div>

            {/* Room Groups */}
            <div className="divide-y divide-border/70">
              {volumeSummary.roomBreakdown.map((rm) => {
                const rmItems = effectiveSurvey.items.filter((i) => i.room === rm.room);
                return (
                  <div key={rm.room} className="p-3.5">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xs font-bold uppercase tracking-wide text-secondary dark:text-[#C5B6C0]">{rm.room}</h3>
                      <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
                        {rm.itemCount} items · {rm.volumeM3.toFixed(2)} m³ · {rm.weightKg} kg
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {rmItems.map((it) => (
                        <div key={it.id} className="flex items-center justify-between gap-2 rounded bg-surface/40 px-3 py-1.5 text-xs">
                          <div className="min-w-0">
                            <span className="font-medium text-foreground">{it.quantity}× {it.name}</span>
                            <span className="text-[11px] text-muted-foreground ml-2">
                              {it.lengthCm}×{it.widthCm}×{it.heightCm} cm · {it.volumeM3} m³
                            </span>
                            {it.fragile && <span className="ml-2 rounded bg-[#BF4448]/12 text-[#BF4448] px-1.5 py-0.5 text-[10px] font-semibold">Fragile</span>}
                          </div>
                          <button type="button" onClick={() => removeItem(it.id)} className="text-muted-foreground hover:text-[#BF4448] p-1" aria-label={`Remove ${it.name}`}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cargo Volume & Material Summary Panel */}
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-card p-4 shadow-card space-y-3">
              <div className="flex items-center gap-2">
                <Box className="h-4 w-4 text-primary" />
                <h2 className="font-heading text-base font-bold">Cargo Volume Summary</h2>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded bg-surface/60 p-2.5">
                  <p className="text-muted-foreground">Unpacked Vol.</p>
                  <p className="font-heading text-lg font-bold tabular-nums">{volumeSummary.unpackedVolumeM3} m³</p>
                </div>
                <div className="rounded bg-primary/10 p-2.5">
                  <p className="text-primary font-medium">Packed (+{effectiveSurvey.packingAllowancePct}%)</p>
                  <p className="font-heading text-lg font-bold text-primary tabular-nums">{volumeSummary.packedVolumeM3} m³</p>
                </div>
                <div className="rounded bg-surface/60 p-2.5">
                  <p className="text-muted-foreground">Equivalent CFT</p>
                  <p className="font-heading text-base font-bold tabular-nums">{volumeSummary.packedVolumeCft} ft³</p>
                </div>
                <div className="rounded bg-surface/60 p-2.5">
                  <p className="text-muted-foreground">Recorded Weight</p>
                  <p className="font-heading text-base font-bold tabular-nums">{volumeSummary.recordedWeightKg} kg</p>
                </div>
              </div>
              <div className="pt-2 border-t border-border/60 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-muted-foreground"><Truck className="h-3.5 w-3.5" /> Suggested Vehicle</span>
                  <span className="font-semibold">{volumeSummary.recommendedVehicleCategory}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-muted-foreground"><UsersRound className="h-3.5 w-3.5" /> Est. Packing Crew</span>
                  <span className="font-semibold">{volumeSummary.recommendedCrewSize} members</span>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                Preliminary planning estimate only; rectangular sums do not guarantee physical vehicle fit or safe lifting capacity.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-card p-4 shadow-card space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#71845C]" />
                  <h2 className="font-heading text-base font-bold">Material Estimate</h2>
                </div>
                <span className="text-xs font-bold text-primary tabular-nums">{matEstimate.totalCartons} cartons</span>
              </div>
              <div className="space-y-1.5 text-xs max-h-[260px] overflow-y-auto">
                {matEstimate.lines.map((l) => (
                  <div key={l.name} className="flex items-center justify-between gap-2 py-1 border-b border-border/50 last:border-0">
                    <span className="text-foreground truncate">{l.name}</span>
                    <span className="font-semibold tabular-nums shrink-0">{l.estimatedQty} {l.unit}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-border flex items-center justify-between text-xs font-bold">
                <span>Est. Consumable Cost</span>
                <span className="tabular-nums text-primary">{formatINR(matEstimate.totalCostPaise)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dummy Modal import guard unused */}
      <Modal open={false} onClose={() => {}} title=""><div /></Modal>
    </div>
  );
}

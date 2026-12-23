import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';

export function ItemMasterPage() {
  const items = useLiveQuery(() => db.itemMaster.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Household Item Master" subtitle="Standardised furniture & appliance catalogue with illustrative dimensions, weights, and handling rules." />
      <DataTable
        data={items}
        searchKeys={['code', 'name', 'category', 'defaultMaterialHint']}
        statusFilterKey="category"
        statusOptions={['Living Room', 'Bedroom', 'Kitchen', 'Dining Room', 'Office', 'Other Items']}
        exportFilename="leo-item-master.csv"
        columns={[
          { key: 'code', header: 'Code', exportValue: (r) => r.code, render: (r) => <span className="font-semibold text-primary">{r.code}</span> },
          { key: 'name', header: 'Item Name', sortValue: (r) => r.name, exportValue: (r) => r.name, render: (r) => <span className="font-medium">{r.name}</span> },
          { key: 'cat', header: 'Category', exportValue: (r) => r.category, render: (r) => r.category },
          { key: 'dim', header: 'Dimensions (cm)', render: (r) => <span className="tabular-nums text-xs">{r.lengthCm} × {r.widthCm} × {r.heightCm}</span> },
          { key: 'vol', header: 'Default Vol.', sortValue: (r) => r.defaultVolumeM3, exportValue: (r) => r.defaultVolumeM3, render: (r) => <span className="tabular-nums font-medium">{r.defaultVolumeM3} m³</span> },
          { key: 'wt', header: 'Est. Wt.', sortValue: (r) => r.defaultWeightKg, render: (r) => <span className="tabular-nums">{r.defaultWeightKg} kg</span> },
          { key: 'flags', header: 'Handling', render: (r) => (
            <div className="flex gap-1">
              {r.fragile && <span className="rounded bg-[#BF4448]/12 text-[#BF4448] px-1.5 py-0.5 text-[10px] font-semibold">Fragile</span>}
              {r.disassemblyRequired && <span className="rounded bg-[#8267AC]/12 text-[#8267AC] px-1.5 py-0.5 text-[10px] font-semibold">Disassemble</span>}
            </div>
          )},
        ]}
      />
    </div>
  );
}

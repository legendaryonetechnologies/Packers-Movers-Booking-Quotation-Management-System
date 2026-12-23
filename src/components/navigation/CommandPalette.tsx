import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Search, X, ArrowRight, FileText, Users, BookmarkCheck, ScanBarcode, Truck, Compass } from 'lucide-react';
import { db } from '@/database/db';
import { NAV_SECTIONS } from '@/config/navigation';
import { useAppStore } from '@/stores/appStore';

interface SearchResult {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  path: string;
}

export function CommandPalette() {
  const { searchOpen, setSearchOpen } = useAppStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const bookings = useLiveQuery(() => db.bookings.toArray(), []) ?? [];
  const customers = useLiveQuery(() => db.customers.toArray(), []) ?? [];
  const quotations = useLiveQuery(() => db.quotations.toArray(), []) ?? [];
  const cartons = useLiveQuery(() => db.cartons.toArray(), []) ?? [];
  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, setSearchOpen]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const out: SearchResult[] = [];

    // Pages
    NAV_SECTIONS.forEach((sec) => {
      sec.items.forEach((item) => {
        if (!q || item.label.toLowerCase().includes(q) || sec.title.toLowerCase().includes(q)) {
          out.push({ id: `pg_${item.path}`, group: 'Pages', title: item.label, subtitle: sec.title, path: item.path });
        }
      });
    });

    if (q.length >= 2) {
      bookings
        .filter((b) => b.bookingNumber.toLowerCase().includes(q) || b.customerName.toLowerCase().includes(q) || b.originCity.toLowerCase().includes(q) || b.destinationCity.toLowerCase().includes(q))
        .slice(0, 6)
        .forEach((b) =>
          out.push({ id: b.id, group: 'Bookings', title: `${b.bookingNumber} — ${b.customerName}`, subtitle: `${b.originCity} → ${b.destinationCity} (${b.stage})`, path: '/bookings' })
        );

      customers
        .filter((c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.city.toLowerCase().includes(q))
        .slice(0, 5)
        .forEach((c) =>
          out.push({ id: c.id, group: 'Customers', title: c.name, subtitle: `${c.code} · ${c.city}`, path: '/customers' })
        );

      quotations
        .filter((qu) => qu.quotationNumber.toLowerCase().includes(q) || qu.customerName.toLowerCase().includes(q))
        .slice(0, 5)
        .forEach((qu) =>
          out.push({ id: qu.id, group: 'Quotations', title: `${qu.quotationNumber} — ${qu.customerName}`, subtitle: `${qu.originCity} → ${qu.destinationCity} · ${qu.status}`, path: '/quotations' })
        );

      cartons
        .filter((ct) => ct.barcode.toLowerCase().includes(q) || ct.contentsSummary.toLowerCase().includes(q))
        .slice(0, 5)
        .forEach((ct) =>
          out.push({ id: ct.id, group: 'Cartons', title: ct.barcode, subtitle: `${ct.sourceRoom} · ${ct.contentsSummary}`, path: '/cartons' })
        );

      vehicles
        .filter((v) => v.code.toLowerCase().includes(q) || v.model.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((v) =>
          out.push({ id: v.id, group: 'Vehicles', title: `${v.code} — ${v.brand} ${v.model}`, subtitle: `${v.category} · ${v.status}`, path: '/vehicles' })
        );
    }

    return out.slice(0, 24);
  }, [query, bookings, customers, quotations, cartons, vehicles]);

  if (!searchOpen) return null;

  const groupIcon = (g: string) => {
    switch (g) {
      case 'Bookings': return <BookmarkCheck className="h-3.5 w-3.5 text-[#397E71]" />;
      case 'Customers': return <Users className="h-3.5 w-3.5 text-[#3F70B2]" />;
      case 'Quotations': return <FileText className="h-3.5 w-3.5 text-[#A77435]" />;
      case 'Cartons': return <ScanBarcode className="h-3.5 w-3.5 text-[#BC763F]" />;
      case 'Vehicles': return <Truck className="h-3.5 w-3.5 text-[#28799B]" />;
      default: return <Compass className="h-3.5 w-3.5 text-primary" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/50 backdrop-blur-[2px]"
      onClick={() => setSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Global Search"
    >
      <div
        className="w-full max-w-xl rounded-lg border border-border bg-card shadow-elevated overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-border">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search bookings (LEO-MOVE-0042), customers, cartons, vehicles, pages…"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="rounded p-1 hover:bg-surface text-muted-foreground"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No matching records or pages found.</p>
          ) : (
            results.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  navigate(r.path);
                  setSearchOpen(false);
                  setQuery('');
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-md hover:bg-surface text-left transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {groupIcon(r.group)}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">{r.title}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{r.subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-surface text-muted-foreground">
                    {r.group}
                  </span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                </div>
              </button>
            ))
          )}
        </div>
        <div className="px-4 py-2 border-t border-border bg-surface/40 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Tip: Press Ctrl+K / Cmd+K anytime</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}

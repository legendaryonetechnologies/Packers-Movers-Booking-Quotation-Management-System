import { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';

interface BarcodeLabelProps {
  value: string;
  height?: number;
  width?: number;
}

export function BarcodeLabel({ value, height = 40, width = 1.4 }: BarcodeLabelProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (svgRef.current && value) {
      try {
        JsBarcode(svgRef.current, value, {
          format: 'CODE128',
          width,
          height,
          displayValue: true,
          fontSize: 11,
          margin: 4,
          background: '#FFFFFF',
          lineColor: '#30282F',
        });
      } catch {
        // Fallback silently for invalid strings
      }
    }
  }, [value, height, width]);

  return <svg ref={svgRef} className="max-w-full rounded bg-white" aria-label={`Barcode ${value}`} />;
}

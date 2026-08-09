import pricingCsv from "@/assets/pricing/aquawash_service_pricing.csv?raw";

export type ServicePriceRow = {
  key: string;
  item: string;
  unit: string;
  price: number;
};

export type CalcItem = ServicePriceRow & {
  label: string;
};

export type CalcGroup = {
  title: string;
  items: CalcItem[];
};

const PRICING_GROUPS: { title: string; keys: string[] }[] = [
  {
    title: "Wash, Dry & Fold",
    keys: [
      "wdfFull",
      "foldOnly",
      "kingBlanket",
      "doonaSingle",
      "doonaDouble",
      "tablecloth15",
      "tablecloth22",
      "pillow",
    ],
  },
  {
    title: "Ironing",
    keys: [
      "ironTshirt",
      "ironShirt",
      "ironComplex",
      "ironBedSingle",
      "ironBedDouble",
      "ironBedKing",
    ],
  },
  {
    title: "Washing & Ironing",
    keys: ["wiPillowcase", "wiBathTowel", "wiHandTowel"],
  },
  {
    title: "Dry Cleaning & Other",
    keys: ["dc1", "dc2", "garmentBag"],
  },
];

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      fields.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  fields.push(current);
  return fields;
}

function parseServicePricingCsv(text: string): ServicePriceRow[] {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((header) => header.trim());

  return lines
    .slice(1)
    .filter((line) => line.trim())
    .map((line) => {
      const values = parseCsvLine(line);
      const row = Object.fromEntries(
        headers.map((header, index) => [header, (values[index] ?? "").trim()]),
      );

      return {
        key: row.key ?? "",
        item: row.item ?? "",
        unit: row.unit ?? "",
        price: Number.parseFloat(row.price ?? "0"),
      };
    });
}

export function formatPrice(amount: number): string {
  return amount > 0 ? `$${amount.toFixed(2)}` : "Quote on request";
}

export function formatItemLabel(item: string, unit: string): string {
  return unit ? `${item} (${unit})` : item;
}

const pricingByKey = new Map(parseServicePricingCsv(pricingCsv).map((row) => [row.key, row]));

export function getPriceByKey(key: string): number | undefined {
  return pricingByKey.get(key)?.price;
}

function toCalcItem(row: ServicePriceRow): CalcItem {
  return {
    ...row,
    label: formatItemLabel(row.item, row.unit),
  };
}

export const calcGroups: CalcGroup[] = PRICING_GROUPS.map(({ title, keys }) => ({
  title,
  items: keys
    .map((key) => pricingByKey.get(key))
    .filter((row): row is ServicePriceRow => row !== undefined)
    .map(toCalcItem),
}));

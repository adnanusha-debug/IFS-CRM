
import { ProductType } from '../types';

export const MZEE_PRODUCTS: Record<string, string[]> = {
  "AC": [
    "MZ-12KC-CW", "MZ-12KINV PRIME", "MZ-12KINV-HCC", "MZ-12KINV-HCW", 
    "MZ-12MG-EC", "MZ-12MG-MAX", "MZ-12MG-PRIME", "MZ-18KC-CW", 
    "MZ-18KINV MAX", "MZ-18KINV PRIME", "MZ-18KINV-HCC", "MZ-18KINV-HCW", 
    "MZ-18MG-EC", "MZ-18MG-MAX", "MZ-18MG-PRIME", "MZ-24KINV-HCC", 
    "MZ-24KINV-HCW", "MZ-FS24KC-CS", "MZ-FS24KINV-HCR"
  ],
  "LED": [
    "32\" SMART FL", "32\"MZ9i", "55 MZ9i", "39\"MZ9i", "50\"MZ9", 
    "49\"MZ9i", "49\"MZ9", "32\"MZ9", "39\"MZ9", "32\" SIMPLE FL", "LED 65",
    "MZ9", "MZ9I", "SMART LED", "SIMPLE LED"
  ],
  "Room Cooler": [
    "MZ-1000-AC", "MZ-900-AC", "MZ-940-AC", "MZ-920-AC", "MZ-910-DC", 
    "MZ-950-DC", "MZ-960-AC", "MZ-930-DC"
  ],
  "Spin Dryer": [
    "MZ-9909-DY", "MZ-090"
  ],
  "Washing Machine": [
    "MZ 290", "MZ-9090-WM", "MZ-190-WM", "MZ-929-WM", "MZ-909-W", 
    "MZ-919-W", "MZ-9000-WM", "MZ-9909 DRYER", "MZ-9080-WM", "MZ-939", 
    "MZ-990-W", "MZ-999-W", "MZ-991-W"
  ],
  "Water Dispenser": [
    "MZ 930", "MZ-930-WD", "MZ-940-WD"
  ]
};

export const inferProductFromModel = (model: string): ProductType | null => {
  if (!model || model.length < 2) return null;
  
  const rawSearch = model.trim().toUpperCase();

  if (
    rawSearch.includes('MZ9') || 
    rawSearch.includes('LED') || 
    rawSearch.includes('SMART FL') ||
    /^(32|39|40|43|49|50|55|65|75)/.test(rawSearch)
  ) {
    return ProductType.LED;
  }

  if (
    rawSearch.includes('WM') || 
    rawSearch.includes('WASHING') || 
    rawSearch.includes('290') || 
    rawSearch.includes('190') || 
    rawSearch.includes('9090') ||
    rawSearch.includes('929')
  ) {
    return ProductType.WASHING_MACHINE;
  }

  if (
    rawSearch.includes('INV') || 
    rawSearch.includes('PRIME') || 
    rawSearch.includes('HCW') || 
    rawSearch.includes('HCC') || 
    rawSearch.includes('12KC') || 
    rawSearch.includes('18KC') || 
    rawSearch.includes('24KC') ||
    rawSearch.includes('MAX')
  ) {
    return ProductType.AC;
  }

  if (rawSearch.includes('WD') || rawSearch.includes('DISPENSER')) {
    return ProductType.WATER_DISPENSER;
  }
  
  if (rawSearch.includes('910') || rawSearch.includes('920') || rawSearch.includes('950') || rawSearch.includes('960')) {
    return ProductType.ROOM_COOLER;
  }

  if (rawSearch.includes('930')) {
    if (rawSearch.includes('WD')) return ProductType.WATER_DISPENSER;
    if (rawSearch.includes('AC') || rawSearch.includes('DC')) return ProductType.ROOM_COOLER;
    return ProductType.WATER_DISPENSER;
  }

  if (rawSearch.includes('DY') || rawSearch.includes('DRYER') || rawSearch.includes('090')) {
    return ProductType.SPIN_DRYER;
  }

  for (const [type, models] of Object.entries(MZEE_PRODUCTS)) {
    if (models.some(m => rawSearch.includes(m.toUpperCase()))) {
      // Map back the string keys to enum values
      const mapping: Record<string, ProductType> = {
        "AC": ProductType.AC,
        "LED": ProductType.LED,
        "Room Cooler": ProductType.ROOM_COOLER,
        "Spin Dryer": ProductType.SPIN_DRYER,
        "Washing Machine": ProductType.WASHING_MACHINE,
        "Water Dispenser": ProductType.WATER_DISPENSER
      };
      return mapping[type] || null;
    }
  }

  return null;
};


export enum ComplaintStatus {
  PENDING = 'Pending',
  ASSIGNED = 'Assigned',
  IN_PROCESS = 'In Process',
  WORK_DONE = 'Work Done',
  VERIFIED = 'Verified',
  CLOSED = 'Closed',
  CANCELLED = 'Cancelled',
  REMINDER = 'Reminder',
  ONLINE = 'Online',
  NOT_RESPONDING = 'Not Responding',
  HOUSE_CLOSED = 'House Closed',
  PFA_CUSTOMER = 'PFA Customer',
  ON_ROOT = 'On Root',
  PART_TO_ATTEND = 'Part to Attend',
  PART_REQUIRED = 'Part Required',
  NOT_AGREE_FOR_PAYMENT = 'Not Agree for Payment',
  COMPLETED = 'Completed'
}

export enum CustomerType {
  WAREHOUSE = 'Warehouse',
  DEALER = 'Dealer',
  CORPORATE = 'Corporate',
  END_USER = 'End User'
}

export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export enum ProductType {
  AC = 'AC',
  LED = 'LED',
  ROOM_COOLER = 'Room Cooler',
  SPIN_DRYER = 'Spin Dryer',
  WASHING_MACHINE = 'Washing Machine',
  WATER_DISPENSER = 'Water Dispenser',
  OTHER = 'Other'
}

export enum UnitType {
  CUSTOMER_UNIT = 'Customer Unit',
  DEALER_UNIT = 'Dealer Unit'
}

export enum ThemeType {
  MZEE = 'MZEE',
  DARK = 'Dark'
}

export enum PartSource {
  SERVICE_CENTER = 'Service Center',
  MARKET = 'Market'
}

export interface AddressEntry {
  id: string;
  label: string;
  fullAddress: string;
  province: string;
  city: string;
  area: string;
}

export interface PartConsumed {
  id: string;
  name: string;
  quantity: number;
}

export interface Technician {
  id: string;
  name: string;
  specialization: string;
}

export interface TechReport {
  remarks: string;
  selectedFaults: string[];
  repairedParts: string[];
  replacedParts: string[];
  partSource: PartSource;
  isWarrantyReplacement: boolean;
  indoorSerial?: string;
  outdoorSerial?: string;
  dealerName?: string;
  totalCollected: number;
  slipNo: string;
  additionalImages: string[];
  audioData?: string;
  customerSignature?: string;
}

export interface Customer {
  id: string;
  type: CustomerType;
  name: string;
  careOf?: string; // C/o Field
  shopReference?: string;
  contactPerson?: string;
  phone: string; // Primary
  secondaryPhone?: string; // Secondary Number
  mobile: string; // Used as primary searchable identifier
  addresses: AddressEntry[];
  createdAt: string;
}

export interface Product {
  id: string;
  customerId: string;
  category: ProductType;
  name: string;
  model: string;
  serialNumber: string; // Optional in logic, but interface remains for structure
  purchaseDate: string;
  dealerName: string;
}

export interface Complaint {
  id: string;
  customerId: string;
  productId: string;
  productType?: ProductType;
  modelNumber?: string;
  serialNumber?: string;
  indoorSerial?: string;
  outdoorSerial?: string;
  purchaseDate?: string;
  unitType?: UnitType;
  dealerName?: string;
  serviceCharges?: number;
  bodyPartsCharges?: number;
  liftingCharges?: number;
  visitCharges?: number;
  logisticsCharges?: number;
  slipNo?: string;
  customerNameSnapshot: string;
  customerTypeSnapshot: CustomerType;
  productModelSnapshot: string;
  phoneSnapshot: string;
  serialNumberSnapshot: string;
  faultDescription: string;
  visitAddress: AddressEntry; // This ensures history remains linked to old address
  status: ComplaintStatus;
  priority: Priority;
  assignedTechnicianId?: string;
  partsUsed?: PartConsumed[];
  customerFeedback?: string;
  technicianRemarks?: string;
  oldRemarks?: string;
  images?: string[];
  techReport?: TechReport;
  createdAt: string;
  logs?: Array<{
    timestamp: string;
    action: string;
    remarks: string;
  }>;
}

export const PRODUCT_REPAIR_PARTS: Record<string, string[]> = {
  [ProductType.AC]: ["GAS CHARGING", "CAPACITOR", "COIL REPAIR", "FLARE NUT", "WIRING"],
  [ProductType.LED]: ["SOFTWARE UPDATE", "BACKLIGHT REPAIR", "POWER SUPPLY", "T-CON BOARD"],
  [ProductType.WASHING_MACHINE]: ["CAPACITOR", "BELT ADJUSTMENT", "DRAIN PIPE", "GEAR BOX REPAIR"],
};

export const PRODUCT_REPLACEMENT_PARTS: Record<string, string[]> = {
  [ProductType.AC]: ["COMPRESSOR", "FAN MOTOR", "REMOTE", "PCB KIT"],
  [ProductType.LED]: ["PANEL", "MAIN BOARD", "REMOTE"],
  [ProductType.WASHING_MACHINE]: ["TIMER", "GEAR BOX", "MOTOR", "SPIN TUB"],
};

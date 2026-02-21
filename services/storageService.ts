
import { Complaint, Customer, Product, Technician } from "../types";

const KEYS = {
  COMPLAINTS: 'ifs_crm_complaints',
  CUSTOMERS: 'ifs_crm_customers',
  PRODUCTS: 'ifs_crm_products',
  TECHNICIANS: 'ifs_crm_technicians'
};

export const storageService = {
  // Complaints
  saveComplaint: (complaint: Complaint): void => {
    const existing = storageService.getComplaints();
    localStorage.setItem(KEYS.COMPLAINTS, JSON.stringify([...existing, complaint]));
  },
  getComplaints: (): Complaint[] => {
    const data = localStorage.getItem(KEYS.COMPLAINTS);
    return data ? JSON.parse(data) : [];
  },
  updateComplaint: (complaint: Complaint): void => {
    const complaints = storageService.getComplaints();
    const updated = complaints.map(c => c.id === complaint.id ? complaint : c);
    localStorage.setItem(KEYS.COMPLAINTS, JSON.stringify(updated));
  },
  generateTicketId: (): string => {
    const complaints = storageService.getComplaints();
    const nextNum = 1000 + complaints.length + 1;
    return `IFS-${nextNum}`;
  },

  // Technicians
  getTechnicians: (): Technician[] => {
    const data = localStorage.getItem(KEYS.TECHNICIANS);
    if (!data) {
      const defaults: Technician[] = [
        { id: 'TECH-001', name: 'Zahid Khan', specialization: 'Refrigeration' },
        { id: 'TECH-002', name: 'Irfan Ahmed', specialization: 'Electronics' },
        { id: 'TECH-003', name: 'Sajid Mehmood', specialization: 'Mechanical' },
      ];
      localStorage.setItem(KEYS.TECHNICIANS, JSON.stringify(defaults));
      return defaults;
    }
    return JSON.parse(data);
  },

  // Customers
  saveCustomer: (customer: Customer): void => {
    const existing = storageService.getCustomers();
    localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify([...existing, customer]));
  },
  updateCustomer: (customer: Customer): void => {
    const existing = storageService.getCustomers();
    const index = existing.findIndex(c => c.id === customer.id);
    if (index !== -1) {
      existing[index] = customer;
      localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(existing));
    }
  },
  getCustomers: (): Customer[] => {
    const data = localStorage.getItem(KEYS.CUSTOMERS);
    return data ? JSON.parse(data) : [];
  },
  getCustomerById: (id: string): Customer | undefined => {
    return storageService.getCustomers().find(c => c.id === id);
  },

  // Products
  saveProduct: (product: Product): void => {
    const existing = storageService.getProducts();
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify([...existing, product]));
  },
  getProducts: (): Product[] => {
    const data = localStorage.getItem(KEYS.PRODUCTS);
    return data ? JSON.parse(data) : [];
  },
  getProductsByCustomer: (customerId: string): Product[] => {
    return storageService.getProducts().filter(p => p.customerId === customerId);
  }
};

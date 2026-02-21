
import { storageService } from './storageService';
import { Customer, Product, Complaint } from '../types';

export interface CustomerCompleteHistory {
  customer: Customer;
  products: Product[];
  complaints: Complaint[];
}

export const dbService = {
  /**
   * Registers a new customer in the master database.
   */
  addCustomer: (customer: Customer): void => {
    storageService.saveCustomer(customer);
  },

  /**
   * Links a product asset to a specific customer.
   */
  addProductToCustomer: (product: Product): void => {
    storageService.saveProduct(product);
  },

  /**
   * Fetches a 360-degree view of a customer by phone or mobile number.
   * Aggregates identity, asset holdings, and service history.
   */
  getCustomerCompleteHistory: (identifier: string): CustomerCompleteHistory | null => {
    const customers = storageService.getCustomers();
    // Search by both phone and mobile
    const customer = customers.find(c => 
      c.phone.replace(/\D/g, '').includes(identifier.replace(/\D/g, '')) || 
      c.mobile.replace(/\D/g, '').includes(identifier.replace(/\D/g, ''))
    );

    if (!customer) return null;

    const products = storageService.getProductsByCustomer(customer.id);
    const complaints = storageService.getComplaints().filter(comp => comp.customerId === customer.id);

    return {
      customer,
      products,
      complaints: complaints.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    };
  }
};

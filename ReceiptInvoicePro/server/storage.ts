import { Invoice, InsertInvoice, InvoiceItem, InsertInvoiceItem } from "@shared/schema";

export interface IStorage {
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  getInvoice(id: number): Promise<Invoice | undefined>;
  createInvoiceItems(invoiceId: number, items: InsertInvoiceItem[]): Promise<InvoiceItem[]>;
  getInvoiceItems(invoiceId: number): Promise<InvoiceItem[]>;
}

export class MemStorage implements IStorage {
  private invoices: Map<number, Invoice>;
  private invoiceItems: Map<number, InvoiceItem>;
  private currentInvoiceId: number;
  private currentItemId: number;

  constructor() {
    this.invoices = new Map();
    this.invoiceItems = new Map();
    this.currentInvoiceId = 1;
    this.currentItemId = 1;
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const id = this.currentInvoiceId++;
    const invoice: Invoice = {
      ...insertInvoice,
      id,
      createdAt: new Date(),
    };
    this.invoices.set(id, invoice);
    return invoice;
  }

  async getInvoice(id: number): Promise<Invoice | undefined> {
    return this.invoices.get(id);
  }

  async createInvoiceItems(
    invoiceId: number,
    items: InsertInvoiceItem[],
  ): Promise<InvoiceItem[]> {
    const createdItems: InvoiceItem[] = items.map((item) => {
      const id = this.currentItemId++;
      const invoiceItem: InvoiceItem = {
        ...item,
        id,
        invoiceId,
      };
      this.invoiceItems.set(id, invoiceItem);
      return invoiceItem;
    });
    return createdItems;
  }

  async getInvoiceItems(invoiceId: number): Promise<InvoiceItem[]> {
    return Array.from(this.invoiceItems.values()).filter(
      (item) => item.invoiceId === invoiceId,
    );
  }
}

export const storage = new MemStorage();

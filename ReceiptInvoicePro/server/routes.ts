import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertInvoiceSchema, insertInvoiceItemSchema } from "@shared/schema";
import multer from "multer";
import { extractReceiptData } from "./anthropic";

const upload = multer({
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/analyze", upload.single("receipt"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const base64Image = req.file.buffer.toString("base64");
      const extractedData = await extractReceiptData(base64Image);
      res.json(extractedData);
    } catch (error) {
      console.error('Receipt analysis error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/invoices", async (req, res) => {
    try {
      console.log('Received invoice data:', req.body);
      const invoiceData = insertInvoiceSchema.parse(req.body);
      const invoice = await storage.createInvoice(invoiceData);
      console.log('Created invoice:', invoice);

      if (req.body.items && Array.isArray(req.body.items)) {
        const items = req.body.items.map((item: any) =>
          insertInvoiceItemSchema.parse(item)
        );
        const createdItems = await storage.createInvoiceItems(invoice.id, items);
        console.log('Created invoice items:', createdItems);
        return res.status(201).json({ ...invoice, items: createdItems });
      }

      res.status(201).json(invoice);
    } catch (error) {
      console.error('Invoice creation error:', error);
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/invoices/:id", async (req, res) => {
    try {
      const invoice = await storage.getInvoice(Number(req.params.id));
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }

      const items = await storage.getInvoiceItems(invoice.id);
      res.json({ invoice, items });
    } catch (error) {
      console.error('Get invoice error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
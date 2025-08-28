import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ExtractedData, insertInvoiceSchema, insertInvoiceItemSchema } from "@shared/schema";
import { formatCurrency } from "@/lib/utils";
import { Trash2, Download } from "lucide-react";
import { Document, PDFDownloadLink, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 12,
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    marginBottom: 10,
  },
  table: {
    width: "100%",
    marginBottom: 20,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    borderBottomStyle: "solid",
    paddingVertical: 8,
  },
  tableHeader: {
    backgroundColor: "#f9fafb",
    fontWeight: "bold",
  },
  tableCell: {
    flex: 1,
    padding: 5,
  },
  totals: {
    marginTop: 20,
    alignItems: "flex-end",
  },
  totalRow: {
    flexDirection: "row",
    marginBottom: 5,
  },
  totalLabel: {
    width: 100,
  },
  totalAmount: {
    width: 100,
    textAlign: "right",
  },
});

interface Props {
  initialData: ExtractedData;
}

const InvoicePDF = ({ data }: any) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.title}>Invoice</Text>
        <Text>PO #: {data.invoiceNumber}</Text>
        <Text>Date: {data.invoiceDate}</Text>
        <Text style={{ marginTop: 10 }}>
          From:{'\n'}{data.ourAddress}
        </Text>
        <Text style={{ marginTop: 10 }}>
          To:{'\n'}{data.customerAddress}
        </Text>
      </View>

      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={styles.tableCell}>Description</Text>
          <Text style={styles.tableCell}>Quantity</Text>
          <Text style={styles.tableCell}>Unit Price</Text>
          <Text style={styles.tableCell}>Amount</Text>
        </View>

        {data.items?.map((item: any, index: number) => (
          <View key={index} style={styles.tableRow}>
            <Text style={styles.tableCell}>{item.description}</Text>
            <Text style={styles.tableCell}>{item.quantity}</Text>
            <Text style={styles.tableCell}>
              {formatCurrency(item.unitPrice)}
            </Text>
            <Text style={styles.tableCell}>
              {formatCurrency(item.amount)}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.totals}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Subtotal:</Text>
          <Text style={styles.totalAmount}>
            {formatCurrency(data.subtotal)}
          </Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Tax Rate:</Text>
          <Text style={styles.totalAmount}>
            {(data.taxRate * 100).toFixed(1)}%
          </Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Tax Amount:</Text>
          <Text style={styles.totalAmount}>
            {formatCurrency(data.taxAmount)}
          </Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalAmount}>
            {formatCurrency(data.total)}
          </Text>
        </View>
      </View>
    </Page>
  </Document>
);

export default function InvoiceForm({ initialData }: Props) {
  const [taxRateDisplay, setTaxRateDisplay] = useState(((initialData.taxRate || 0.095) * 100).toFixed(2));
  
  const form = useForm({
    resolver: zodResolver(insertInvoiceSchema.extend({
      items: insertInvoiceItemSchema.array(),
    })),
    defaultValues: {
      invoiceNumber: "",
      customerAddress: "",
      ourAddress: "",
      invoiceDate: new Date().toLocaleDateString(),
      items: initialData.items || [],
      subtotal: initialData.subtotal,
      taxRate: initialData.taxRate || 0.095,
      taxAmount: initialData.taxAmount,
      total: initialData.total,
      receiptImage: initialData.receiptImage || "",
    },
  });

  useEffect(() => {
    const items = form.getValues("items") || [];
    const subtotal = items.reduce((sum, item) => sum + Number(item.amount), 0);
    const taxRate = form.getValues("taxRate") || 0;
    const taxAmount = subtotal * taxRate;
    const total = subtotal + taxAmount;

    form.setValue("subtotal", subtotal);
    form.setValue("taxAmount", taxAmount);
    form.setValue("total", total);
  }, [form.watch("items"), form.watch("taxRate")]);

  const addItem = () => {
    const items = form.getValues("items") || [];
    form.setValue("items", [
      ...items,
      { description: "", quantity: 1, unitPrice: 0, amount: 0 },
    ]);
  };

  const removeItem = (index: number) => {
    const items = form.getValues("items");
    form.setValue(
      "items",
      items.filter((_: any, i: number) => i !== index),
    );
  };

  const formData = form.watch();

  return (
    <Form {...form}>
      <form className="space-y-6">
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="invoiceNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>PO #</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="PO-001" />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="invoiceDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Invoice Date</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="ourAddress"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Our Address</FormLabel>
                <FormControl>
                  <textarea
                    {...field}
                    className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Enter your business address"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="customerAddress"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Customer Address</FormLabel>
                <FormControl>
                  <textarea
                    {...field}
                    className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Enter customer's full address"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {form.watch("items")?.map((item: any, index: number) => (
            <div key={index} className="flex gap-4 items-start">
              <FormField
                control={form.control}
                name={`items.${index}.description`}
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`items.${index}.quantity`}
                render={({ field }) => (
                  <FormItem className="w-24">
                    <FormLabel>Qty</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        onChange={(e) => {
                          field.onChange(Number(e.target.value));
                          const items = form.getValues("items");
                          items[index].amount =
                            Number(e.target.value) * items[index].unitPrice;
                          form.setValue("items", items);
                        }}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`items.${index}.unitPrice`}
                render={({ field }) => (
                  <FormItem className="w-32">
                    <FormLabel>Unit Price</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        step="0.01"
                        onChange={(e) => {
                          field.onChange(Number(e.target.value));
                          const items = form.getValues("items");
                          items[index].amount =
                            items[index].quantity * Number(e.target.value);
                          form.setValue("items", items);
                        }}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`items.${index}.amount`}
                render={({ field }) => (
                  <FormItem className="w-32">
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <Input {...field} disabled />
                    </FormControl>
                  </FormItem>
                )}
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="mt-8"
                onClick={() => removeItem(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        <Button type="button" variant="outline" onClick={addItem}>
          Add Item
        </Button>

        <div className="border-t pt-4">
          <FormField
            control={form.control}
            name="taxRate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tax Rate (%)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    onChange={(e) => {
                      const displayValue = e.target.value;
                      const decimalValue = Number(displayValue) / 100;
                      setTaxRateDisplay(displayValue);
                      field.onChange(decimalValue);
                    }}
                    value={taxRateDisplay}
                    placeholder="9.75"
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>
              {formatCurrency(
                form
                  .watch("items")
                  ?.reduce((sum: number, item: any) => sum + Number(item.amount), 0) || 0,
              )}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Tax Rate</span>
            <span>{taxRateDisplay}%</span>
          </div>
          <div className="flex justify-between">
            <span>Tax Amount</span>
            <span>{formatCurrency(form.watch("taxAmount"))}</span>
          </div>
          <div className="flex justify-between font-bold">
            <span>Total</span>
            <span>{formatCurrency(form.watch("total"))}</span>
          </div>
        </div>

        <div className="space-y-4">
          <PDFDownloadLink
            document={<InvoicePDF data={formData} />}
            fileName={`invoice-${formData.invoiceNumber || 'unknown'}.pdf`}
          >
            {({ loading, error }) => (
              <Button
                type="button"
                className="w-full"
                variant="default"
                disabled={loading}
              >
                <Download className="mr-2 h-4 w-4" />
                {loading ? "Preparing Download..." : error ? "Download Failed" : "Download Invoice"}
              </Button>
            )}
          </PDFDownloadLink>
        </div>
      </form>
    </Form>
  );
}
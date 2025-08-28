import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { PDFViewer, PDFDownloadLink, Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { formatCurrency } from "@/lib/utils";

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
    display: "table",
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
  invoiceId: number;
}

const InvoicePDF = ({ invoice, items }: any) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.title}>Invoice</Text>
        <Text>Invoice #: {invoice?.id}</Text>
        <Text>Date: {invoice?.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : ''}</Text>
      </View>

      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={styles.tableCell}>Description</Text>
          <Text style={styles.tableCell}>Quantity</Text>
          <Text style={styles.tableCell}>Unit Price</Text>
          <Text style={styles.tableCell}>Amount</Text>
        </View>

        {items?.map((item: any, index: number) => (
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
            {formatCurrency(invoice?.subtotal || 0)}
          </Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Tax Rate:</Text>
          <Text style={styles.totalAmount}>
            {(invoice?.taxRate * 100).toFixed(1)}%
          </Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Tax Amount:</Text>
          <Text style={styles.totalAmount}>
            {formatCurrency(invoice?.taxAmount || 0)}
          </Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalAmount}>
            {formatCurrency(invoice?.total || 0)}
          </Text>
        </View>
      </View>
    </Page>
  </Document>
);

export default function PreviewPDF({ invoiceId }: Props) {
  const { data, isLoading, error } = useQuery({
    queryKey: [`/api/invoices/${invoiceId}`],
  });

  if (isLoading) {
    return <div className="text-center p-4">Loading preview...</div>;
  }

  if (error) {
    return <div className="text-center text-red-500 p-4">Error loading invoice</div>;
  }

  const { invoice, items } = data;

  return (
    <div className="space-y-4">
      <div className="h-[600px] w-full border rounded-lg overflow-hidden">
        <PDFViewer width="100%" height="100%">
          <InvoicePDF invoice={invoice} items={items} />
        </PDFViewer>
      </div>

      <PDFDownloadLink
        document={<InvoicePDF invoice={invoice} items={items} />}
        fileName={`invoice-${invoice?.id || 'unknown'}.pdf`}
      >
        {({ loading, error }) => (
          <Button className="w-full" disabled={loading}>
            <Download className="mr-2 h-4 w-4" />
            {loading ? "Preparing Download..." : error ? "Download Failed" : "Download Invoice"}
          </Button>
        )}
      </PDFDownloadLink>
    </div>
  );
}
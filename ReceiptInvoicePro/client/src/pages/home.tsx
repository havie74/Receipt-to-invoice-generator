import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import FileUpload from "@/components/file-upload";
import InvoiceForm from "@/components/invoice-form";
import ReceiptPreview from "@/components/receipt-preview";
import { ExtractedData } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const { toast } = useToast();

  const handleExtractedData = (data: ExtractedData) => {
    setExtractedData(data);
    setShowPreview(true);
    setShowInvoiceForm(false);
    toast({
      title: "Receipt processed successfully",
      description: "Please verify the extracted information below.",
    });
  };

  const handlePreviewConfirm = () => {
    setShowPreview(false);
    setShowInvoiceForm(true);
    toast({
      title: "Information confirmed",
      description: "You can now edit the invoice details.",
    });
  };

  const handlePreviewReject = () => {
    setExtractedData(null);
    setShowPreview(false);
    setShowInvoiceForm(false);
    toast({
      title: "Starting over",
      description: "Please upload a new receipt.",
    });
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Receipt to Invoice Generator</CardTitle>
          </CardHeader>
          <CardContent>
            <FileUpload onExtracted={handleExtractedData} />
          </CardContent>
        </Card>

        {extractedData && showPreview && (
          <ReceiptPreview
            data={extractedData}
            onConfirm={handlePreviewConfirm}
            onReject={handlePreviewReject}
          />
        )}

        {extractedData && showInvoiceForm && (
          <Card>
            <CardHeader>
              <CardTitle>Edit Invoice Details</CardTitle>
            </CardHeader>
            <CardContent>
              <InvoiceForm initialData={extractedData} />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
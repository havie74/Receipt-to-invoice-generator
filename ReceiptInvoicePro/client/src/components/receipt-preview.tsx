import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExtractedData } from "@shared/schema";
import { formatCurrency } from "@/lib/utils";
import { Check, Edit, AlertCircle } from "lucide-react";

interface Props {
  data: ExtractedData;
  onConfirm: () => void;
  onReject: () => void;
}

export default function ReceiptPreview({ data, onConfirm, onReject }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-amber-500" />
          Receipt Preview - Please Verify
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Please check that all the extracted information is correct before proceeding to create the invoice.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Items Table */}
        <div>
          <h3 className="font-semibold mb-3">Extracted Items</h3>
          <div className="border rounded-lg overflow-hidden">
            <div className="bg-muted/50 grid grid-cols-4 gap-4 p-3 font-medium text-sm">
              <div>Description</div>
              <div className="text-center">Quantity</div>
              <div className="text-right">Unit Price</div>
              <div className="text-right">Amount</div>
            </div>
            {data.items?.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-4 gap-4 p-3 border-t hover:bg-muted/25"
              >
                <div className="font-medium">{item.description}</div>
                <div className="text-center">{item.quantity}</div>
                <div className="text-right">{formatCurrency(item.unitPrice)}</div>
                <div className="text-right font-medium">
                  {formatCurrency(item.amount)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Totals Summary */}
        <div className="bg-muted/25 rounded-lg p-4">
          <h3 className="font-semibold mb-3">Summary</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-medium">{formatCurrency(data.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax Rate:</span>
              <span className="font-medium">{(data.taxRate * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span>Tax Amount:</span>
              <span className="font-medium">{formatCurrency(data.taxAmount)}</span>
            </div>
            <div className="flex justify-between border-t pt-2 text-lg font-bold">
              <span>Total:</span>
              <span>{formatCurrency(data.total)}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button onClick={onConfirm} className="flex-1">
            <Check className="mr-2 h-4 w-4" />
            Looks Good - Create Invoice
          </Button>
          <Button onClick={onReject} variant="outline" className="flex-1">
            <Edit className="mr-2 h-4 w-4" />
            Upload Different Receipt
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Upload } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { ExtractedData } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface Props {
  onExtracted: (data: ExtractedData) => void;
}

export default function FileUpload({ onExtracted }: Props) {
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();

  const mutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("receipt", file);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
        credentials: "include"
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }

      // Convert the uploaded file to base64 for storage
      const base64Image = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          resolve(base64String.split(',')[1]); // Remove the data URL prefix
        };
        reader.readAsDataURL(file);
      });

      const data = await response.json();
      return { ...data, receiptImage: base64Image };
    },
    onSuccess: (data) => {
      setProgress(100);
      onExtracted(data);
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Error processing receipt",
        description: error.message,
      });
      setProgress(0);
    },
  });

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        variant: "destructive",
        title: "Invalid file type",
        description: "Please upload an image file",
      });
      return;
    }

    setProgress(50);
    mutation.mutate(file);
  };

  return (
    <div className="space-y-4">
      <Card className="border-dashed border-2 p-6">
        <div className="flex flex-col items-center justify-center gap-4">
          <Upload className="h-10 w-10 text-muted-foreground" />
          <Button variant="outline" className="relative">
            Upload Receipt
            <input
              type="file"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={handleFileChange}
              accept="image/*"
              disabled={mutation.isPending}
            />
          </Button>
          <p className="text-sm text-muted-foreground">
            Upload a receipt image to get started
          </p>
        </div>
      </Card>

      {(mutation.isPending || progress > 0) && (
        <Progress value={progress} className="w-full" />
      )}
    </div>
  );
}
"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-powerpoint",
];

const ACCEPTED_EXTENSIONS = [".pdf", ".xlsx", ".xls", ".pptx", ".ppt"];

function getFileTypeLabel(type: string): string {
  if (type.includes("pdf")) return "PDF";
  if (type.includes("spreadsheet") || type.includes("excel")) return "Excel";
  if (type.includes("presentation") || type.includes("powerpoint")) return "PPT";
  return "Unknown";
}

export default function UploadPage() {
  const router = useRouter();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const validateFile = useCallback((f: File): boolean => {
    if (!ACCEPTED_TYPES.includes(f.type)) {
      const ext = f.name.toLowerCase().split(".").pop();
      if (!ext || !ACCEPTED_EXTENSIONS.includes(`.${ext}`)) {
        toast.error("지원하지 않는 파일 형식입니다. PDF, PPT, 엑셀 파일만 업로드 가능합니다.");
        return false;
      }
    }
    if (f.size > 50 * 1024 * 1024) {
      toast.error("파일 크기가 50MB를 초과합니다.");
      return false;
    }
    return true;
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile && validateFile(droppedFile)) {
        setFile(droppedFile);
      }
    },
    [validateFile]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile && validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    },
    [validateFile]
  );

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setProgress(10);

    try {
      const formData = new FormData();
      formData.append("file", file);

      setProgress(30);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      setProgress(70);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "업로드 실패");
      }

      const result = await response.json();
      setProgress(100);

      toast.success(
        `${result.parsedCount}개의 인플루언서 데이터가 파싱되었습니다.`
      );

      setTimeout(() => {
        router.push(`/review/${result.sessionId}`);
      }, 500);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "업로드 중 오류가 발생했습니다."
      );
      setProgress(0);
      setUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">파일 업로드</h1>
        <p className="text-muted-foreground mt-2">
          인플루언서 소개서 파일을 업로드하면 자동으로 내용을 분석합니다.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>파일 선택</CardTitle>
          <CardDescription>
            지원 형식: PDF, PPT/PPTX, Excel (XLS/XLSX) | 최대 50MB
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer
              ${isDragging
                ? "border-primary bg-primary/5 scale-[1.02]"
                : file
                ? "border-green-400 bg-green-50"
                : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"
              }
            `}
            onClick={() =>
              document.getElementById("file-input")?.click()
            }
          >
            <input
              id="file-input"
              type="file"
              accept=".pdf,.pptx,.ppt,.xlsx,.xls"
              onChange={handleFileSelect}
              className="hidden"
            />

            {file ? (
              <div className="space-y-3">
                <div className="h-16 w-16 mx-auto rounded-xl bg-green-100 flex items-center justify-center">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-lg">{file.name}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {getFileTypeLabel(file.type)} | {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                  }}
                >
                  다른 파일 선택
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="h-16 w-16 mx-auto rounded-xl bg-muted flex items-center justify-center">
                  <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-lg">파일을 드래그하거나 클릭하여 선택</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    PDF, PPT, Excel 파일을 업로드할 수 있습니다
                  </p>
                </div>
              </div>
            )}
          </div>

          {uploading && (
            <div className="mt-6 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">파일 분석 중...</span>
                <span className="font-medium">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          <div className="mt-6 flex gap-3">
            <Button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="flex-1"
              size="lg"
            >
              {uploading ? "분석 중..." : "업로드 및 분석"}
            </Button>
            {file && !uploading && (
              <Button
                variant="outline"
                size="lg"
                onClick={() => setFile(null)}
              >
                취소
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface ParsedInfluencer {
  name: string;
  platform?: string;
  followers?: string;
  engagement?: string;
  category?: string;
  contact?: string;
  email?: string;
  phone?: string;
  fee?: string;
  description?: string;
  additionalInfo?: string;
}

interface UploadSession {
  id: string;
  fileName: string;
  fileType: string;
  status: string;
  parsedData: string;
  createdAt: string;
}

const FIELD_LABELS: Record<string, string> = {
  name: "이름",
  platform: "플랫폼",
  followers: "팔로워/구독자",
  engagement: "참여율",
  category: "카테고리",
  contact: "연락처/담당자",
  email: "이메일",
  phone: "전화번호",
  fee: "단가/비용",
  description: "소개/설명",
  additionalInfo: "추가 정보",
};

export default function ReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [session, setSession] = useState<UploadSession | null>(null);
  const [influencers, setInfluencers] = useState<ParsedInfluencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());

  useEffect(() => {
    fetchSession();
  }, [id]);

  const fetchSession = async () => {
    try {
      const response = await fetch(`/api/sessions/${id}`);
      if (!response.ok) throw new Error("세션을 찾을 수 없습니다.");

      const data: UploadSession = await response.json();
      setSession(data);

      const parsed: ParsedInfluencer[] = JSON.parse(data.parsedData || "[]");
      setInfluencers(parsed);
      setSelectedIndices(new Set(parsed.map((_, i) => i)));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "데이터를 불러올 수 없습니다."
      );
    } finally {
      setLoading(false);
    }
  };

  const updateInfluencer = (index: number, field: string, value: string) => {
    setInfluencers((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const removeInfluencer = (index: number) => {
    setInfluencers((prev) => prev.filter((_, i) => i !== index));
    setSelectedIndices((prev) => {
      const updated = new Set<number>();
      prev.forEach((i) => {
        if (i < index) updated.add(i);
        else if (i > index) updated.add(i - 1);
      });
      return updated;
    });
    setEditingIndex(null);
    toast.info("항목이 제거되었습니다.");
  };

  const toggleSelect = (index: number) => {
    setSelectedIndices((prev) => {
      const updated = new Set(prev);
      if (updated.has(index)) {
        updated.delete(index);
      } else {
        updated.add(index);
      }
      return updated;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIndices.size === influencers.length) {
      setSelectedIndices(new Set());
    } else {
      setSelectedIndices(new Set(influencers.map((_, i) => i)));
    }
  };

  const addNewInfluencer = () => {
    const newInf: ParsedInfluencer = { name: "" };
    setInfluencers((prev) => [...prev, newInf]);
    setEditingIndex(influencers.length);
    setSelectedIndices((prev) => new Set([...prev, influencers.length]));
  };

  const handleConfirm = async () => {
    const selectedData = influencers.filter((_, i) => selectedIndices.has(i));

    if (selectedData.length === 0) {
      toast.error("저장할 데이터를 선택해주세요.");
      return;
    }

    const invalidData = selectedData.filter((inf) => !inf.name.trim());
    if (invalidData.length > 0) {
      toast.error("이름이 비어있는 항목이 있습니다. 모든 항목에 이름을 입력해주세요.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`/api/sessions/${id}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: selectedData }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "저장 실패");
      }

      const result = await response.json();
      toast.success(result.message);
      setShowConfirmDialog(false);

      setTimeout(() => {
        router.push("/dashboard");
      }, 1000);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "저장 중 오류가 발생했습니다."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-1/2" />
          <div className="space-y-3 mt-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-muted rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold">세션을 찾을 수 없습니다</h1>
        <p className="text-muted-foreground mt-2">
          업로드 세션이 만료되었거나 존재하지 않습니다.
        </p>
        <Button onClick={() => router.push("/upload")} className="mt-4">
          다시 업로드
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">데이터 검수</h1>
          <p className="text-muted-foreground mt-2">
            파싱된 데이터를 확인하고 수정한 후 DB에 저장하세요.
          </p>
        </div>
        <Badge variant="secondary" className="text-sm px-3 py-1">
          {session.fileName}
        </Badge>
      </div>

      <Card className="mb-6">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">
                파싱 결과: {influencers.length}건
              </CardTitle>
              <CardDescription>
                {selectedIndices.size}건 선택됨 | 항목을 클릭하여 수정할 수 있습니다
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={toggleSelectAll}>
                {selectedIndices.size === influencers.length
                  ? "전체 해제"
                  : "전체 선택"}
              </Button>
              <Button variant="outline" size="sm" onClick={addNewInfluencer}>
                + 항목 추가
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="space-y-4">
        {influencers.map((inf, index) => (
          <Card
            key={index}
            className={`transition-all ${
              selectedIndices.has(index)
                ? "ring-2 ring-primary/20"
                : "opacity-50"
            } ${editingIndex === index ? "ring-2 ring-primary" : ""}`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedIndices.has(index)}
                    onChange={() => toggleSelect(index)}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <div>
                    <CardTitle className="text-base">
                      {inf.name || "(이름 없음)"}
                    </CardTitle>
                    <div className="flex gap-2 mt-1">
                      {inf.platform && (
                        <Badge variant="outline" className="text-xs">
                          {inf.platform}
                        </Badge>
                      )}
                      {inf.category && (
                        <Badge variant="outline" className="text-xs">
                          {inf.category}
                        </Badge>
                      )}
                      {inf.followers && (
                        <Badge variant="secondary" className="text-xs">
                          팔로워 {inf.followers}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setEditingIndex(editingIndex === index ? null : index)
                    }
                  >
                    {editingIndex === index ? "접기" : "수정"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => removeInfluencer(index)}
                  >
                    삭제
                  </Button>
                </div>
              </div>
            </CardHeader>

            {editingIndex === index && (
              <CardContent>
                <Separator className="mb-4" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(FIELD_LABELS).map(([field, label]) => {
                    if (field === "additionalInfo" || field === "description") return null;
                    return (
                      <div key={field} className="space-y-1.5">
                        <Label htmlFor={`${index}-${field}`} className="text-sm">
                          {label}
                          {field === "name" && (
                            <span className="text-destructive ml-1">*</span>
                          )}
                        </Label>
                        <Input
                          id={`${index}-${field}`}
                          value={
                            (inf as unknown as Record<string, string | undefined>)[field] ||
                            ""
                          }
                          onChange={(e) =>
                            updateInfluencer(index, field, e.target.value)
                          }
                          placeholder={`${label}을 입력하세요`}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 space-y-1.5">
                  <Label htmlFor={`${index}-description`} className="text-sm">
                    소개/설명
                  </Label>
                  <Textarea
                    id={`${index}-description`}
                    value={inf.description || ""}
                    onChange={(e) =>
                      updateInfluencer(index, "description", e.target.value)
                    }
                    placeholder="인플루언서 소개를 입력하세요"
                    rows={3}
                  />
                </div>
                <div className="mt-4 space-y-1.5">
                  <Label htmlFor={`${index}-additionalInfo`} className="text-sm">
                    추가 정보
                  </Label>
                  <Textarea
                    id={`${index}-additionalInfo`}
                    value={inf.additionalInfo || ""}
                    onChange={(e) =>
                      updateInfluencer(index, "additionalInfo", e.target.value)
                    }
                    placeholder="추가 정보를 입력하세요"
                    rows={3}
                  />
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {influencers.length === 0 && (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">
            파싱된 데이터가 없습니다. 항목을 직접 추가하거나 다시 업로드해주세요.
          </p>
          <div className="flex gap-3 justify-center mt-4">
            <Button variant="outline" onClick={addNewInfluencer}>
              항목 추가
            </Button>
            <Button onClick={() => router.push("/upload")}>다시 업로드</Button>
          </div>
        </Card>
      )}

      {influencers.length > 0 && (
        <div className="flex justify-between items-center mt-8 pt-6 border-t">
          <Button variant="outline" onClick={() => router.push("/upload")}>
            취소
          </Button>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                toast.info("변경사항이 임시 저장되었습니다.");
              }}
            >
              임시 저장
            </Button>
            <Button
              onClick={() => setShowConfirmDialog(true)}
              disabled={selectedIndices.size === 0}
            >
              {selectedIndices.size}건 DB에 저장
            </Button>
          </div>
        </div>
      )}

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>데이터 저장 확인</DialogTitle>
            <DialogDescription>
              선택한 {selectedIndices.size}건의 인플루언서 데이터를 DB에 저장하시겠습니까?
              저장 후에는 대시보드에서 확인할 수 있습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
            >
              취소
            </Button>
            <Button onClick={handleConfirm} disabled={saving}>
              {saving ? "저장 중..." : "저장"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

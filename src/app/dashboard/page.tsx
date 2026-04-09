"use client";

import { useState, useEffect, useCallback } from "react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

interface Influencer {
  id: string;
  name: string;
  platform: string | null;
  followers: string | null;
  engagement: string | null;
  category: string | null;
  contact: string | null;
  email: string | null;
  phone: string | null;
  fee: string | null;
  description: string | null;
  additionalInfo: string | null;
  sourceFileName: string | null;
  createdAt: string;
  updatedAt: string;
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

export default function DashboardPage() {
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [selectedInfluencer, setSelectedInfluencer] =
    useState<Influencer | null>(null);
  const [editingInfluencer, setEditingInfluencer] =
    useState<Influencer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Influencer | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchInfluencers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (platformFilter) params.set("platform", platformFilter);
      if (categoryFilter) params.set("category", categoryFilter);

      const response = await fetch(`/api/influencers?${params.toString()}`);
      if (!response.ok) throw new Error("데이터를 불러올 수 없습니다.");

      const result = await response.json();
      setInfluencers(result.data);
      setTotal(result.total);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "데이터 로드 실패"
      );
    } finally {
      setLoading(false);
    }
  }, [search, platformFilter, categoryFilter]);

  useEffect(() => {
    const debounce = setTimeout(fetchInfluencers, 300);
    return () => clearTimeout(debounce);
  }, [fetchInfluencers]);

  const uniquePlatforms = [
    ...new Set(
      influencers
        .map((i) => i.platform)
        .filter(Boolean) as string[]
    ),
  ];
  const uniqueCategories = [
    ...new Set(
      influencers
        .map((i) => i.category)
        .filter(Boolean) as string[]
    ),
  ];

  const handleEdit = (influencer: Influencer) => {
    setEditingInfluencer({ ...influencer });
    setSelectedInfluencer(null);
  };

  const handleSave = async () => {
    if (!editingInfluencer) return;

    setSaving(true);
    try {
      const response = await fetch(
        `/api/influencers/${editingInfluencer.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editingInfluencer),
        }
      );

      if (!response.ok) throw new Error("업데이트 실패");

      toast.success("인플루언서 정보가 업데이트되었습니다.");
      setEditingInfluencer(null);
      fetchInfluencers();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "업데이트 중 오류 발생"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      const response = await fetch(`/api/influencers/${deleteTarget.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("삭제 실패");

      toast.success("인플루언서가 삭제되었습니다.");
      setDeleteTarget(null);
      fetchInfluencers();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "삭제 중 오류 발생"
      );
    }
  };

  const stats = {
    total,
    platforms: uniquePlatforms.length,
    categories: uniqueCategories.length,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">대시보드</h1>
          <p className="text-muted-foreground mt-2">
            저장된 인플루언서 데이터를 관리합니다.
          </p>
        </div>
        <a href="/upload">
          <Button>새 파일 업로드</Button>
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>전체 인플루언서</CardDescription>
            <CardTitle className="text-3xl">{stats.total}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>활동 플랫폼</CardDescription>
            <CardTitle className="text-3xl">{stats.platforms}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>카테고리</CardDescription>
            <CardTitle className="text-3xl">{stats.categories}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">검색 및 필터</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="이름, 이메일, 설명으로 검색..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <select
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm bg-background"
              >
                <option value="">모든 플랫폼</option>
                {uniquePlatforms.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm bg-background"
              >
                <option value="">모든 카테고리</option>
                {uniqueCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {(search || platformFilter || categoryFilter) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearch("");
                    setPlatformFilter("");
                    setCategoryFilter("");
                  }}
                >
                  초기화
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">
              <div className="animate-pulse space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-12 bg-muted rounded" />
                ))}
              </div>
            </div>
          ) : influencers.length === 0 ? (
            <div className="p-12 text-center">
              <div className="h-16 w-16 mx-auto rounded-xl bg-muted flex items-center justify-center mb-4">
                <svg
                  className="w-8 h-8 text-muted-foreground"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-lg mb-1">
                데이터가 없습니다
              </h3>
              <p className="text-muted-foreground text-sm mb-4">
                인플루언서 소개서를 업로드하여 시작하세요.
              </p>
              <a href="/upload">
                <Button>파일 업로드</Button>
              </a>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">이름</TableHead>
                    <TableHead>플랫폼</TableHead>
                    <TableHead>팔로워</TableHead>
                    <TableHead>카테고리</TableHead>
                    <TableHead>이메일</TableHead>
                    <TableHead>단가</TableHead>
                    <TableHead className="text-right">작업</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {influencers.map((inf) => (
                    <TableRow
                      key={inf.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => setSelectedInfluencer(inf)}
                    >
                      <TableCell className="font-medium">{inf.name}</TableCell>
                      <TableCell>
                        {inf.platform ? (
                          <Badge variant="outline">{inf.platform}</Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>{inf.followers || "-"}</TableCell>
                      <TableCell>
                        {inf.category ? (
                          <Badge variant="secondary">{inf.category}</Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {inf.email || "-"}
                      </TableCell>
                      <TableCell>{inf.fee || "-"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(inf);
                            }}
                          >
                            수정
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget(inf);
                            }}
                          >
                            삭제
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog
        open={!!selectedInfluencer}
        onOpenChange={() => setSelectedInfluencer(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedInfluencer?.name}</DialogTitle>
            <DialogDescription>
              인플루언서 상세 정보
            </DialogDescription>
          </DialogHeader>
          {selectedInfluencer && (
            <div className="space-y-4">
              <div className="flex gap-2 flex-wrap">
                {selectedInfluencer.platform && (
                  <Badge>{selectedInfluencer.platform}</Badge>
                )}
                {selectedInfluencer.category && (
                  <Badge variant="secondary">
                    {selectedInfluencer.category}
                  </Badge>
                )}
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(FIELD_LABELS).map(([field, label]) => {
                  const value =
                    selectedInfluencer[
                      field as keyof Influencer
                    ];
                  if (!value || field === "name") return null;
                  return (
                    <div key={field} className={field === "description" || field === "additionalInfo" ? "col-span-2" : ""}>
                      <p className="text-sm font-medium text-muted-foreground">
                        {label}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap">{String(value)}</p>
                    </div>
                  );
                })}
              </div>
              <Separator />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>
                  소스: {selectedInfluencer.sourceFileName || "알 수 없음"}
                </span>
                <span>
                  등록일:{" "}
                  {new Date(selectedInfluencer.createdAt).toLocaleDateString(
                    "ko-KR"
                  )}
                </span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSelectedInfluencer(null)}
            >
              닫기
            </Button>
            <Button
              onClick={() => selectedInfluencer && handleEdit(selectedInfluencer)}
            >
              수정
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={!!editingInfluencer}
        onOpenChange={() => setEditingInfluencer(null)}
      >
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>인플루언서 수정</DialogTitle>
            <DialogDescription>
              정보를 수정하고 저장 버튼을 눌러주세요.
            </DialogDescription>
          </DialogHeader>
          {editingInfluencer && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(FIELD_LABELS).map(([field, label]) => {
                  if (field === "description" || field === "additionalInfo")
                    return null;
                  return (
                    <div key={field} className="space-y-1.5">
                      <Label className="text-sm">
                        {label}
                        {field === "name" && (
                          <span className="text-destructive ml-1">*</span>
                        )}
                      </Label>
                      <Input
                        value={
                          (
                            editingInfluencer as unknown as Record<
                              string,
                              string
                            >
                          )[field] || ""
                        }
                        onChange={(e) =>
                          setEditingInfluencer({
                            ...editingInfluencer,
                            [field]: e.target.value,
                          })
                        }
                      />
                    </div>
                  );
                })}
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">소개/설명</Label>
                <Textarea
                  value={editingInfluencer.description || ""}
                  onChange={(e) =>
                    setEditingInfluencer({
                      ...editingInfluencer,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">추가 정보</Label>
                <Textarea
                  value={editingInfluencer.additionalInfo || ""}
                  onChange={(e) =>
                    setEditingInfluencer({
                      ...editingInfluencer,
                      additionalInfo: e.target.value,
                    })
                  }
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditingInfluencer(null)}
            >
              취소
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "저장 중..." : "저장"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>삭제 확인</DialogTitle>
            <DialogDescription>
              {deleteTarget?.name} 인플루언서를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              취소
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              삭제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

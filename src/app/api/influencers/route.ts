import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const platform = searchParams.get("platform") || "";
    const category = searchParams.get("category") || "";

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (platform) {
      where.platform = { contains: platform };
    }

    if (category) {
      where.category = { contains: category };
    }

    const influencers = await prisma.influencer.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const total = await prisma.influencer.count({ where });

    return NextResponse.json({
      data: influencers,
      total,
    });
  } catch (error) {
    console.error("Influencers fetch error:", error);
    return NextResponse.json(
      { error: "인플루언서 목록을 불러오는 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

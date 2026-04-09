import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { ParsedInfluencer } from "@/lib/parse-file";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const influencers: ParsedInfluencer[] = body.data;

    if (!influencers || influencers.length === 0) {
      return NextResponse.json(
        { error: "저장할 데이터가 없습니다." },
        { status: 400 }
      );
    }

    const session = await prisma.uploadSession.findUnique({
      where: { id },
    });

    if (!session) {
      return NextResponse.json(
        { error: "세션을 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    const created = await prisma.$transaction(
      influencers.map((inf) =>
        prisma.influencer.create({
          data: {
            name: inf.name,
            platform: inf.platform || null,
            followers: inf.followers || null,
            engagement: inf.engagement || null,
            category: inf.category || null,
            contact: inf.contact || null,
            email: inf.email || null,
            phone: inf.phone || null,
            fee: inf.fee || null,
            description: inf.description || null,
            additionalInfo: inf.additionalInfo || null,
            sourceFileName: session.fileName,
          },
        })
      )
    );

    await prisma.uploadSession.update({
      where: { id },
      data: { status: "confirmed" },
    });

    return NextResponse.json({
      success: true,
      count: created.length,
      message: `${created.length}명의 인플루언서 데이터가 저장되었습니다.`,
    });
  } catch (error) {
    console.error("Confirm error:", error);
    return NextResponse.json(
      { error: "데이터 저장 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

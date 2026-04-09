import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const influencer = await prisma.influencer.findUnique({
      where: { id },
    });

    if (!influencer) {
      return NextResponse.json(
        { error: "인플루언서를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    return NextResponse.json(influencer);
  } catch (error) {
    console.error("Influencer fetch error:", error);
    return NextResponse.json(
      { error: "인플루언서를 불러오는 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const influencer = await prisma.influencer.update({
      where: { id },
      data: {
        name: body.name,
        platform: body.platform,
        followers: body.followers,
        engagement: body.engagement,
        category: body.category,
        contact: body.contact,
        email: body.email,
        phone: body.phone,
        fee: body.fee,
        description: body.description,
        additionalInfo: body.additionalInfo,
      },
    });

    return NextResponse.json(influencer);
  } catch (error) {
    console.error("Influencer update error:", error);
    return NextResponse.json(
      { error: "인플루언서 업데이트 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.influencer.delete({
      where: { id },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Influencer delete error:", error);
    return NextResponse.json(
      { error: "인플루언서 삭제 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

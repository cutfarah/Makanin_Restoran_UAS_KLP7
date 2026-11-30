
import { NextResponse } from "next/server";
import { prisma } from "../../../../../src/lib/prisma";
import { getCurrentUser } from "../../../../../src/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Silakan login." },
        { status: 401 }
      );
    }

    if (user.role !== "CUSTOMER") {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 403 }
      );
    }

    const subtotal = Number(
      new URL(request.url).searchParams.get("subtotal") || 0
    );

    if (!Number.isSafeInteger(subtotal) || subtotal < 0) {
      return NextResponse.json(
        { success: false, message: "Subtotal tidak valid." },
        { status: 400 }
      );
    }

    const now = new Date();

    const vouchers = await prisma.voucher.findMany({
      where: {
        isActive: true,
        startsAt: { lte: now },
        expiresAt: { gte: now }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    const data = vouchers
      .filter(v =>
        v.usageLimit === null ||
        v.usedCount < v.usageLimit
      )
      .map(v => {
        const eligible = subtotal >= v.minimumPurchase;

        let discount = 0;

        if (eligible) {
          discount =
            v.discountType === "PERCENTAGE"
              ? Math.floor(
                  subtotal * v.discountValue / 100
                )
              : v.discountValue;

          if (v.maximumDiscount !== null) {
            discount = Math.min(
              discount,
              v.maximumDiscount
            );
          }

          discount = Math.min(
            subtotal,
            Math.max(0, discount)
          );
        }

        return {
          id: v.id,
          code: v.code,
          description: v.description,
          discountType: v.discountType,
          discountValue: v.discountValue,
          minimumPurchase: v.minimumPurchase,
          maximumDiscount: v.maximumDiscount,
          expiresAt: v.expiresAt,
          eligible,
          remainingPurchase: Math.max(
            0,
            v.minimumPurchase - subtotal
          ),
          discountAmount: discount
        };
      });

    return NextResponse.json(
      {
        success: true,
        data
      },
      {
        headers: {
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {
    console.error("GET customer vouchers:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil voucher."
      },
      { status: 500 }
    );
  }
}
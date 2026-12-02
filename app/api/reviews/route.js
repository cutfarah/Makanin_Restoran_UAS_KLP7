import { NextResponse } from "next/server";
import { prisma } from "../../../src/lib/prisma";
import { getCurrentUser } from "../../../src/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

// GET: Mengambil ulasan dan rating rata-rata makanan
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const foodId = Number(searchParams.get("foodId"));

    if (
      !searchParams.has("foodId") ||
      !Number.isInteger(foodId) ||
      foodId <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "ID makanan tidak valid."
        },
        { status: 400 }
      );
    }

    const [reviews, summary] = await Promise.all([
      prisma.review.findMany({
        where: { foodId },
        include: {
          user: {
            select: {
              name: true
            }
          }
        },
        orderBy: {
          createdAt: "desc"
        }
      }),

      prisma.review.aggregate({
        where: { foodId },
        _avg: {
          rating: true
        },
        _count: {
          _all: true
        }
      })
    ]);

    return NextResponse.json({
      success: true,
      data: reviews,
      summary: {
        averageRating: Number(
          (summary._avg.rating || 0).toFixed(1)
        ),
        totalReviews: summary._count._all
      }
    });

  } catch (error) {
    console.error("GET reviews:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil ulasan."
      },
      { status: 500 }
    );
  }
}

// POST: Menambahkan ulasan makanan
export async function POST(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Silakan login terlebih dahulu."
        },
        { status: 401 }
      );
    }

    if (user.role !== "CUSTOMER") {
      return NextResponse.json(
        {
          success: false,
          message: "Hanya pelanggan yang dapat memberikan ulasan."
        },
        { status: 403 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Format data tidak valid."
        },
        { status: 400 }
      );
    }

    const orderId = String(body.orderId || "").trim();
    const foodId = Number(body.foodId);
    const rating = Number(body.rating);

    if (
      !orderId ||
      !Number.isInteger(foodId) ||
      foodId <= 0 ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Pesanan, makanan, atau rating tidak valid."
        },
        { status: 400 }
      );
    }

    if (
      body.comment !== undefined &&
      body.comment !== null &&
      typeof body.comment !== "string"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Format komentar tidak valid."
        },
        { status: 400 }
      );
    }

    const comment = String(body.comment || "").trim();

    if (comment.length > 1000) {
      return NextResponse.json(
        {
          success: false,
          message: "Komentar maksimal 1000 karakter."
        },
        { status: 400 }
      );
    }

    // Pastikan pesanan milik customer,
    // sudah selesai, dan mengandung makanan tersebut.
    const orderItem = await prisma.orderItem.findFirst({
      where: {
        orderId,
        foodId,
        order: {
          customerId: user.id,
          status: "COMPLETED"
        }
      },
      select: {
        id: true
      }
    });

    if (!orderItem) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Ulasan hanya dapat diberikan untuk makanan dari pesanan milikmu yang sudah selesai."
        },
        { status: 403 }
      );
    }

    const review = await prisma.review.create({
      data: {
        userId: user.id,
        foodId,
        orderId,
        rating,
        comment: comment || null
      },
      include: {
        user: {
          select: {
            name: true
          }
        }
      }
    });

    return NextResponse.json(
      {
        success: true,
        message: "Ulasan berhasil disimpan.",
        data: review
      },
      { status: 201 }
    );

  } catch (error) {
    // Mencegah ulasan ganda
    if (error.code === "P2002") {
      return NextResponse.json(
        {
          success: false,
          message: "Makanan ini sudah kamu ulas pada pesanan tersebut."
        },
        { status: 409 }
      );
    }

    console.error("POST reviews:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal menyimpan ulasan."
      },
      { status: 500 }
    );
  }
}
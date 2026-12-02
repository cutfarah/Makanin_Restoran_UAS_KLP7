import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";
import { requireRole } from "../../../../src/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

// GET: Mengambil riwayat aktivitas admin
export async function GET(request) {
  const access = await requireRole("ADMIN");

  if (!access.user) {
    return NextResponse.json(
      {
        success: false,
        message: access.message,
      },
      { status: access.status }
    );
  }

  try {
    const { searchParams } = new URL(request.url);

    const pageParam = Number(searchParams.get("page") || 1);
    const limitParam = Number(searchParams.get("limit") || 20);

    const page = Number.isInteger(pageParam) && pageParam > 0
      ? pageParam
      : 1;

    const limit = Number.isInteger(limitParam)
      ? Math.min(Math.max(limitParam, 1), 100)
      : 20;

    const action = searchParams.get("action")?.trim();
    const entity = searchParams.get("entity")?.trim();

    const where = {
      ...(action ? { action } : {}),
      ...(entity ? { entity } : {}),
    };

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.auditLog.count({ where }),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Berhasil mengambil audit logs.",
        data: logs,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );

  } catch (error) {
    console.error("GET audit logs:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil audit logs.",
      },
      { status: 500 }
    );
  }
}
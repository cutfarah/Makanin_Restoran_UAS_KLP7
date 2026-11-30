
import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";
import { getCurrentUser } from "../../../../src/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function checkAdmin() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      error: "Silakan login.",
      status: 401
    };
  }

  if (user.role !== "ADMIN") {
    return {
      error: "Akses ditolak.",
      status: 403
    };
  }

  return { user };
}

function buildVoucherData(body, existing = {}) {
  const get = key =>
    body[key] !== undefined ? body[key] : existing[key];

  const code = String(get("code") || "")
    .trim()
    .toUpperCase();

  const description = String(
    get("description") || ""
  ).trim();

  const discountType = get("discountType");
  const discountValue = Number(get("discountValue"));
  const minimumPurchase = Number(
    get("minimumPurchase") ?? 0
  );

  const maxRaw = get("maximumDiscount");
  const maximumDiscount =
    maxRaw === null || maxRaw === ""
      ? null
      : Number(maxRaw);

  const usageRaw = get("usageLimit");
  const usageLimit =
    usageRaw === null || usageRaw === ""
      ? null
      : Number(usageRaw);

  const startsAt = new Date(get("startsAt"));
  const expiresAt = new Date(get("expiresAt"));

  const isActive = get("isActive") ?? true;

  if (!/^[A-Z0-9_-]{3,30}$/.test(code)) {
    return { error: "Kode voucher harus 3-30 karakter." };
  }

  if (!["FIXED", "PERCENTAGE"].includes(discountType)) {
    return { error: "Jenis diskon tidak valid." };
  }

  if (
    !Number.isSafeInteger(discountValue) ||
    discountValue <= 0 ||
    discountValue > 2147483647
  ) {
    return { error: "Nilai diskon tidak valid." };
  }

  if (
    discountType === "PERCENTAGE" &&
    discountValue > 100
  ) {
    return { error: "Diskon persentase maksimal 100%." };
  }

  if (
    !Number.isSafeInteger(minimumPurchase) ||
    minimumPurchase < 0 ||
    minimumPurchase > 2147483647
  ) {
    return { error: "Minimum pembelian tidak valid." };
  }

  if (
    maximumDiscount !== null &&
    (
      !Number.isSafeInteger(maximumDiscount) ||
      maximumDiscount <= 0 ||
      maximumDiscount > 2147483647
    )
  ) {
    return { error: "Maksimum diskon tidak valid." };
  }

  if (
    usageLimit !== null &&
    (
      !Number.isSafeInteger(usageLimit) ||
      usageLimit <= 0 ||
      usageLimit > 2147483647
    )
  ) {
    return { error: "Batas penggunaan tidak valid." };
  }

  if (
    Number.isNaN(startsAt.getTime()) ||
    Number.isNaN(expiresAt.getTime()) ||
    startsAt >= expiresAt
  ) {
    return { error: "Periode voucher tidak valid." };
  }

  if (typeof isActive !== "boolean") {
    return { error: "Status voucher tidak valid." };
  }

  return {
    data: {
      code,
      description: description || null,
      discountType,
      discountValue,
      minimumPurchase,
      maximumDiscount,
      startsAt,
      expiresAt,
      usageLimit,
      isActive
    }
  };
}

// GET: Ambil semua voucher
export async function GET() {
  try {
    const auth = await checkAdmin();

    if (auth.error) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status }
      );
    }

    const vouchers = await prisma.voucher.findMany({
      orderBy: {
        createdAt: "desc"
      }
    });

    return NextResponse.json({
      success: true,
      data: vouchers
    });

  } catch (error) {
    console.error("GET vouchers:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil voucher."
      },
      { status: 500 }
    );
  }
}

// POST: Tambah voucher
export async function POST(request) {
  try {
    const auth = await checkAdmin();

    if (auth.error) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status }
      );
    }

    const body = await request.json();
    const result = buildVoucherData(body);

    if (result.error) {
      return NextResponse.json(
        { success: false, message: result.error },
        { status: 400 }
      );
    }

    const voucher = await prisma.voucher.create({
      data: result.data
    });

    return NextResponse.json({
      success: true,
      message: "Voucher berhasil dibuat.",
      data: voucher
    }, { status: 201 });

  } catch (error) {
    console.error("POST voucher:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.code === "P2002"
          ? "Kode voucher sudah digunakan."
          : "Gagal membuat voucher."
      },
      { status: error.code === "P2002" ? 409 : 500 }
    );
  }
}

// PATCH: Edit voucher
export async function PATCH(request) {
  try {
    const auth = await checkAdmin();

    if (auth.error) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status }
      );
    }

    const body = await request.json();
    const id = Number(body.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return NextResponse.json(
        { success: false, message: "ID voucher tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.voucher.findUnique({
      where: { id }
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Voucher tidak ditemukan." },
        { status: 404 }
      );
    }

    const result = buildVoucherData(body, existing);

    if (result.error) {
      return NextResponse.json(
        { success: false, message: result.error },
        { status: 400 }
      );
    }

    const voucher = await prisma.voucher.update({
      where: { id },
      data: result.data
    });

    return NextResponse.json({
      success: true,
      message: "Voucher berhasil diperbarui.",
      data: voucher
    });

  } catch (error) {
    console.error("PATCH voucher:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.code === "P2002"
          ? "Kode voucher sudah digunakan."
          : "Gagal memperbarui voucher."
      },
      { status: error.code === "P2002" ? 409 : 500 }
    );
  }
}

// DELETE: Hapus voucher
export async function DELETE(request) {
  try {
    const auth = await checkAdmin();

    if (auth.error) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status }
      );
    }

    const id = Number(
      new URL(request.url).searchParams.get("id")
    );

    if (!Number.isSafeInteger(id) || id <= 0) {
      return NextResponse.json(
        { success: false, message: "ID voucher tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.voucher.findUnique({
      where: { id }
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Voucher tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.voucher.delete({
      where: { id }
    });

    return NextResponse.json({
      success: true,
      message: "Voucher berhasil dihapus."
    });

  } catch (error) {
    console.error("DELETE voucher:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal menghapus voucher."
      },
      { status: 500 }
    );
  }
}

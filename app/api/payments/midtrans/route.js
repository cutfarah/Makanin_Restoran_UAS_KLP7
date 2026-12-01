
import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";
import { getCurrentUser } from "../../../../src/lib/auth";
import { getMidtransSnap } from "../../../../src/lib/midtrans";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// =====================================
// CREATE MIDTRANS SNAP TRANSACTION
// =====================================

export async function POST(request) {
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

    const body = await request.json();
    const orderId = String(body.orderId || "").trim();

    if (!orderId) {
      return NextResponse.json(
        { success: false, message: "ID pesanan wajib diisi." },
        { status: 400 }
      );
    }

    // Ambil pesanan milik customer yang login
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        customerId: user.id
      },
      include: {
        payment: true
      }
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!order.payment) {
      return NextResponse.json(
        { success: false, message: "Data pembayaran tidak ditemukan." },
        { status: 404 }
      );
    }

    if (order.payment.method !== "MIDTRANS") {
      return NextResponse.json(
        { success: false, message: "Pesanan tidak menggunakan Midtrans." },
        { status: 400 }
      );
    }

    if (order.status === "CANCELLED") {
      return NextResponse.json(
        { success: false, message: "Pesanan sudah dibatalkan." },
        { status: 400 }
      );
    }

    if (order.payment.status === "PAID") {
      return NextResponse.json(
        { success: false, message: "Pesanan sudah dibayar." },
        { status: 400 }
      );
    }

    if (order.payment.status !== "PENDING") {
      return NextResponse.json(
        { success: false, message: "Status pembayaran tidak dapat diproses." },
        { status: 400 }
      );
    }

    if (!Number.isSafeInteger(order.total) || order.total <= 0) {
      return NextResponse.json(
        { success: false, message: "Total pembayaran tidak valid." },
        { status: 400 }
      );
    }

    // Jika transaksi sudah pernah dibuat,
    // gunakan kembali URL pembayaran yang tersimpan.
    if (
      order.payment.midtransOrderId &&
      order.payment.redirectUrl
    ) {
      return NextResponse.json({
        success: true,
        message: "Transaksi pembayaran sudah tersedia.",
        redirectUrl: order.payment.redirectUrl
      });
    }

    // Gunakan kode pesanan sebagai ID transaksi Midtrans
    const midtransOrderId =
      order.payment.midtransOrderId || order.orderCode;

    const snap = getMidtransSnap();

    const transaction = await snap.createTransaction({
      transaction_details: {
        order_id: midtransOrderId,
        gross_amount: order.total
      },

      customer_details: {
        first_name: order.customerName,
        email: order.customerEmail,
        phone: order.customerPhone
      }
    });

    if (!transaction.redirect_url) {
      throw new Error(
        "Midtrans tidak memberikan URL pembayaran."
      );
    }

    // Simpan informasi transaksi ke database
    await prisma.payment.update({
      where: {
        id: order.payment.id
      },
      data: {
        midtransOrderId,
        redirectUrl: transaction.redirect_url,
        transactionStatus: "pending"
      }
    });

    return NextResponse.json({
      success: true,
      message: "Transaksi Midtrans berhasil dibuat.",
      redirectUrl: transaction.redirect_url,
      orderCode: order.orderCode
    });

  } catch (error) {
    console.error("POST Midtrans:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal membuat transaksi pembayaran Midtrans."
      },
      { status: 500 }
    );
  }
}

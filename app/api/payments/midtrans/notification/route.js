
import { NextResponse } from "next/server";
import { prisma } from "../../../../../src/lib/prisma";
import {
  verifyMidtransSignature
} from "../../../../../src/lib/midtrans";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// =====================================
// MIDTRANS PAYMENT WEBHOOK
// =====================================

export async function POST(request) {
  try {
    const notification = await request.json();

    // 1. VERIFIKASI SIGNATURE MIDTRANS
    if (!verifyMidtransSignature(notification)) {
      return NextResponse.json(
        {
          success: false,
          message: "Signature Midtrans tidak valid."
        },
        { status: 401 }
      );
    }

    const midtransOrderId = String(
      notification.order_id || ""
    );

    // 2. CARI PEMBAYARAN DI DATABASE
    const payment = await prisma.payment.findUnique({
      where: {
        midtransOrderId
      },
      include: {
        order: true
      }
    });

    if (!payment) {
      return NextResponse.json(
        {
          success: false,
          message: "Pembayaran tidak ditemukan."
        },
        { status: 404 }
      );
    }

    if (payment.method !== "MIDTRANS") {
      return NextResponse.json(
        {
          success: false,
          message: "Metode pembayaran tidak sesuai."
        },
        { status: 400 }
      );
    }

    // 3. VALIDASI NOMINAL PEMBAYARAN
    const grossAmount = Number(notification.gross_amount);

    if (
      !Number.isFinite(grossAmount) ||
      grossAmount !== payment.amount
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Nominal pembayaran tidak sesuai."
        },
        { status: 400 }
      );
    }

    // 4. BACA STATUS TRANSAKSI MIDTRANS
    const transactionStatus = String(
      notification.transaction_status || ""
    ).toLowerCase();

    const fraudStatus = String(
      notification.fraud_status || ""
    ).toLowerCase();

    let newPaymentStatus = null;

    if (
      ["settlement", "capture"].includes(transactionStatus)
    ) {
      if (
        String(notification.status_code) === "200" &&
        (!fraudStatus || fraudStatus === "accept")
      ) {
        newPaymentStatus = "PAID";
      } else if (fraudStatus === "deny") {
        newPaymentStatus = "FAILED";
      } else {
        newPaymentStatus = "PENDING";
      }

    } else if (transactionStatus === "pending") {
      newPaymentStatus = "PENDING";

    } else if (
      ["deny", "cancel", "expire"].includes(transactionStatus)
    ) {
      newPaymentStatus = "FAILED";

    } else if (
      ["refund", "partial_refund"].includes(transactionStatus)
    ) {
      newPaymentStatus = "REFUNDED";
    }

    // Abaikan status yang belum ditangani
    if (!newPaymentStatus) {
      return NextResponse.json({
        success: true,
        message: "Status transaksi belum memerlukan pembaruan."
      });
    }

    // 5. CEGAH STATUS PEMBAYARAN MUNDUR
    if (
      payment.status === "REFUNDED" ||
      (
        payment.status === "PAID" &&
        newPaymentStatus !== "REFUNDED"
      ) ||
      (
        payment.status === "FAILED" &&
        newPaymentStatus === "PENDING"
      )
    ) {
      return NextResponse.json({
        success: true,
        message: "Notifikasi sudah diproses atau tidak memerlukan perubahan."
      });
    }

    // 6. UPDATE DATABASE SECARA ATOMIK
    const updated = await prisma.$transaction(async tx => {

      const changed = await tx.payment.updateMany({
        where: {
          id: payment.id,
          status: payment.status
        },
        data: {
          status: newPaymentStatus,

          midtransTransactionId:
            notification.transaction_id
              ? String(notification.transaction_id)
              : payment.midtransTransactionId,

          transactionStatus,
          fraudStatus:
            notification.fraud_status
              ? String(notification.fraud_status)
              : payment.fraudStatus,

          paymentType:
            notification.payment_type
              ? String(notification.payment_type)
              : payment.paymentType,

          paidAt:
            newPaymentStatus === "PAID"
              ? (payment.paidAt || new Date())
              : payment.paidAt
        }
      });

      // Notifikasi duplikat atau perubahan bersamaan
      if (changed.count !== 1) {
        return false;
      }

      // 7. NOTIFIKASI CUSTOMER
      if (
        ["PAID", "FAILED", "REFUNDED"].includes(newPaymentStatus)
      ) {
        const isCancelled =
          payment.order.status === "CANCELLED";

        let title;
        let message;

        if (newPaymentStatus === "PAID") {
          title = isCancelled
            ? "Pembayaran diterima, pesanan dibatalkan"
            : "Pembayaran berhasil";

          message = isCancelled
            ? `Pembayaran pesanan ${payment.order.orderCode} diterima, tetapi pesanan sudah dibatalkan. Silakan hubungi admin untuk tindak lanjut.`
            : `Pembayaran pesanan ${payment.order.orderCode} berhasil diterima.`;

        } else if (newPaymentStatus === "FAILED") {
          title = "Pembayaran gagal";
          message = `Pembayaran pesanan ${payment.order.orderCode} gagal, dibatalkan, atau kedaluwarsa.`;

        } else {
          title = "Pembayaran dikembalikan";
          message = `Status pembayaran pesanan ${payment.order.orderCode} telah diperbarui menjadi pengembalian dana.`;
        }

        await tx.notification.create({
          data: {
            userId: payment.order.customerId,
            orderId: payment.orderId,
            title,
            message
          }
        });
      }

      return true;
    });

    return NextResponse.json({
      success: true,
      message: updated
        ? "Notifikasi Midtrans berhasil diproses."
        : "Notifikasi sudah diproses sebelumnya."
    });

  } catch (error) {
    console.error("Midtrans webhook:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal memproses notifikasi pembayaran."
      },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";
import { getCurrentUser } from "../../../../src/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

// Validasi format tanggal YYYY-MM-DD
function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

// Mengambil awal hari berdasarkan zona waktu WIB
function jakartaMidnight(value) {
  return new Date(`${value}T00:00:00.000+07:00`);
}

// Mengambil tanggal berikutnya
function nextDate(value) {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + 1);

  return date.toISOString().slice(0, 10);
}

// Mengelompokkan tanggal berdasarkan WIB
function getJakartaDate(value) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(value);

  const date = Object.fromEntries(
    parts.map(part => [part.type, part.value])
  );

  return `${date.year}-${date.month}-${date.day}`;
}

// GET: Mengambil laporan penjualan
export async function GET(request) {
  try {
    // Periksa session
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

    // Hanya ADMIN yang boleh melihat laporan
    if (user.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "Akses ditolak."
        },
        { status: 403 }
      );
    }

    // Ambil filter tanggal
    const { searchParams } = new URL(request.url);

    const startDate = searchParams.get("startDate") || null;
    const endDate = searchParams.get("endDate") || null;

    const orderType = searchParams.get("orderType") || "ALL";

    if (!["ALL", "DINE_IN", "DELIVERY"].includes(orderType)) {
      return NextResponse.json(
        {
          success: false,
          message: "Jenis pesanan tidak valid."
        },
        { status: 400 }
      );
    }
    if (
      (startDate && !isValidDate(startDate)) ||
      (endDate && !isValidDate(endDate))
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Format tanggal harus YYYY-MM-DD."
        },
        { status: 400 }
      );
    }

    if (startDate && endDate && startDate > endDate) {
      return NextResponse.json(
        {
          success: false,
          message: "Tanggal awal tidak boleh melebihi tanggal akhir."
        },
        { status: 400 }
      );
    }

    // Kondisi pencarian berdasarkan tanggal
    const where = {};

    if (orderType !== "ALL") {
      where.orderType = orderType;
    }

    if (startDate || endDate) {
      where.createdAt = {};

      if (startDate) {
        where.createdAt.gte = jakartaMidnight(startDate);
      }

      if (endDate) {
        where.createdAt.lt = jakartaMidnight(
          nextDate(endDate)
        );
      }
    }

    // Ambil data pesanan dan pembayaran dari Prisma
    const orders = await prisma.order.findMany({
      where,
      select: {
        id: true,
        orderCode: true,
        createdAt: true,
        orderType: true,
        status: true,
        customerName: true,
        customerPhone: true,
        subtotal: true,
        deliveryFee: true,
        discountAmount: true,
        total: true,

        payment: {
          select: {
            method: true,
            status: true,
            amount: true,
            paidAt: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    // Pesanan yang tidak dibatalkan
    const activeOrders = orders.filter(
      order => order.status !== "CANCELLED"
    );

    // Pembayaran yang benar-benar tercatat lunas
    const paidOrders = activeOrders.filter(
      order => order.payment?.status === "PAID"
    );

    const cancelledOrders = orders.filter(
      order => order.status === "CANCELLED"
    );

    const refundedOrders = orders.filter(
      order => order.payment?.status === "REFUNDED"
    );

    const unpaidOrders = activeOrders.filter(
      order =>
        !order.payment ||
        ["PENDING", "FAILED"].includes(order.payment.status)
    );

    // Total omzet dari pembayaran yang lunas
    const totalRevenue = paidOrders.reduce(
      (sum, order) =>
        sum + Number(order.payment.amount || 0),
      0
    );

    // Nilai seluruh pesanan yang tidak dibatalkan
    const totalOrderValue = activeOrders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

    // Hitung statistik berdasarkan jenis pesanan
    const orderTypes = {
      DINE_IN: orders.filter(
        order => order.orderType === "DINE_IN"
      ).length,

      DELIVERY: orders.filter(
        order => order.orderType === "DELIVERY"
      ).length
    };

    // Hitung statistik berdasarkan status pesanan
    const validStatuses = [
      "PENDING_CONFIRMATION",
      "PROCESSING",
      "PREPARING",
      "OUT_FOR_DELIVERY",
      "COMPLETED",
      "CANCELLED"
    ];

    const orderStatuses = Object.fromEntries(
      validStatuses.map(status => [
        status,
        orders.filter(order => order.status === status).length
      ])
    );

    // Kelompokkan penjualan berdasarkan tanggal
    const dailyMap = new Map();

    for (const order of orders) {
      const date = getJakartaDate(order.createdAt);

      if (!dailyMap.has(date)) {
        dailyMap.set(date, {
          date,
          totalOrders: 0,
          paidOrders: 0,
          revenue: 0
        });
      }

      const daily = dailyMap.get(date);

      daily.totalOrders++;

      if (
        order.status !== "CANCELLED" &&
        order.payment?.status === "PAID"
      ) {
        daily.paidOrders++;
        daily.revenue += Number(order.payment.amount || 0);
      }
    }

    const salesByDate = Array.from(
      dailyMap.values()
    ).sort((a, b) => a.date.localeCompare(b.date));

    // Kelompokkan berdasarkan metode pembayaran
    const paymentMap = new Map();

    for (const order of orders) {
      if (!order.payment) continue;

      const method = order.payment.method;

      if (!paymentMap.has(method)) {
        paymentMap.set(method, {
          method,
          totalOrders: 0,
          paidOrders: 0,
          revenue: 0
        });
      }

      const payment = paymentMap.get(method);

      payment.totalOrders++;

      if (
        order.status !== "CANCELLED" &&
        order.payment.status === "PAID"
      ) {
        payment.paidOrders++;
        payment.revenue += Number(order.payment.amount || 0);
      }
    }

    const paymentMethods = Array.from(
      paymentMap.values()
    );

    // Data ringkasan laporan
    const summary = {
      totalOrders: orders.length,
      activeOrders: activeOrders.length,
      completedOrders: orderStatuses.COMPLETED,
      cancelledOrders: cancelledOrders.length,
      paidOrders: paidOrders.length,
      unpaidOrders: unpaidOrders.length,
      refundedOrders: refundedOrders.length,
      totalRevenue,
      totalOrderValue
    };

    // Data untuk ekspor laporan
    const exportData = orders.map(order => ({
      orderCode: order.orderCode,
      createdAt: order.createdAt,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      orderType: order.orderType,
      status: order.status,
      paymentMethod: order.payment?.method || "-",
      paymentStatus: order.payment?.status || "-",
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      discountAmount: order.discountAmount,
      total: order.total
    }));

    return NextResponse.json(
      {
        success: true,
        message: "Laporan penjualan berhasil diambil.",
        data: {
          period: {
            startDate,
            endDate
          },
          summary,
          orderTypes,
          orderStatuses,
          paymentMethods,
          salesByDate,
          orders: exportData
        }
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "Pragma": "no-cache",
          "Expires": "0"
        }
      }
    );

  } catch (error) {
    console.error("GET sales reports:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil laporan penjualan."
      },
      { status: 500 }
    );
  }
}
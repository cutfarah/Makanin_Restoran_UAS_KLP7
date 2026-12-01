
import { NextResponse } from "next/server";
import { prisma } from "../../../src/lib/prisma";
import { getCurrentUser } from "../../../src/lib/auth";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

// GET: Ambil pesanan dari Prisma
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Silakan login." },
        { status: 401 }
      );
    }

    const orders = await prisma.order.findMany({
      where: user.role === "ADMIN"
        ? {}
        : { customerId: user.id },
  include: {
  items: true,
  payment: true,

  reviews: {
    select: {
      foodId: true
    }
  },

  statusHistory: {
    orderBy: {
      createdAt: "asc"
    }
  },
  notifications: true
},
   orderBy: {
        createdAt: "desc"
      }
    });

    return NextResponse.json(
      {
        success: true,
        data: orders
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "Pragma": "no-cache",
          "Expires": "0"
        }
      }
    );

  } catch (error) {
    console.error("GET orders:", error);

    return NextResponse.json(
      { success: false, message: "Gagal mengambil pesanan." },
      { status: 500 }
    );
  }
}

// POST: Buat pesanan ke Prisma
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

    const voucherCode = String(body.voucherCode || "")
      .trim()
      .toUpperCase();

    const orderType = {
      "Dine In": "DINE_IN",
      "Online": "DELIVERY"
    }[body.orderType];

    const paymentMethod = {
    "COD": "CASH",
    "Transfer Bank": "BANK_TRANSFER",
    "GoPay": "GOPAY",
    "Midtrans": "MIDTRANS"
  }[body.payment];

    if (!orderType || !paymentMethod) {
      return NextResponse.json(
        { success: false, message: "Jenis pesanan atau pembayaran tidak valid." },
        { status: 400 }
      );
    }

   const name = String(body.name || "").trim();
const phone = String(body.phone || "").trim();
const tableNumber = String(body.tableNumber || "").trim();

// AMBIL KOMPONEN ALAMAT LENGKAP
const rawAddress = body.addressDetails &&
  typeof body.addressDetails === "object" &&
  !Array.isArray(body.addressDetails)
    ? body.addressDetails
    : {};

const addressFields = {
  street: String(rawAddress.street || "").trim(),
  rtRw: String(rawAddress.rtRw || "").trim(),
  village: String(rawAddress.village || "").trim(),
  district: String(rawAddress.district || "").trim(),
  city: String(rawAddress.city || "").trim(),
  province: String(rawAddress.province || "").trim(),
  postalCode: String(rawAddress.postalCode || "").trim(),
  landmark: String(rawAddress.landmark || "").trim()
};

let address = "";

if (orderType === "DELIVERY") {
  const requiredFields = [
    addressFields.street,
    addressFields.village,
    addressFields.district,
    addressFields.city,
    addressFields.province,
    addressFields.postalCode
  ];

  if (requiredFields.some(value => !value)) {
    return NextResponse.json(
      {
        success: false,
        message: "Komponen alamat pengantaran belum lengkap."
      },
      { status: 400 }
    );
  }

  if (!/^[0-9]{5}$/.test(addressFields.postalCode)) {
    return NextResponse.json(
      {
        success: false,
        message: "Kode pos harus terdiri dari 5 angka."
      },
      { status: 400 }
    );
  }

  const limits = {
    street: 150,
    rtRw: 20,
    village: 100,
    district: 100,
    city: 100,
    province: 100,
    postalCode: 5,
    landmark: 150
  };

  if (Object.entries(addressFields).some(
    ([key, value]) => value.length > limits[key]
  )) {
    return NextResponse.json(
      {
        success: false,
        message: "Ada komponen alamat yang terlalu panjang."
      },
      { status: 400 }
    );
  }

  address = [
    addressFields.street,
    addressFields.rtRw ? `RT/RW ${addressFields.rtRw}` : null,
    `Kel. ${addressFields.village}`,
    `Kec. ${addressFields.district}`,
    addressFields.city,
    addressFields.province,
    addressFields.postalCode,
    addressFields.landmark
      ? `Patokan: ${addressFields.landmark}`
      : null
  ].filter(Boolean).join(", ");

  if (address.length > 500) {
    return NextResponse.json(
      {
        success: false,
        message: "Alamat pengantaran maksimal 500 karakter."
      },
      { status: 400 }
    );
  }
}

    // CATATAN PESANAN
const notesForKitchen = String(
  body.notesForKitchen || ""
).trim();

const notesForCourier = orderType === "DELIVERY"
  ? String(body.notesForCourier || "").trim()
  : "";
  if (
  notesForKitchen.length > 500 ||
  notesForCourier.length > 500
) {
  return NextResponse.json(
    {
      success: false,
      message: "Catatan maksimal 500 karakter."
    },
    { status: 400 }
  );
}

    if (!name || !/^[0-9]{10,13}$/.test(phone)) {
      return NextResponse.json(
        { success: false, message: "Data pelanggan tidak valid." },
        { status: 400 }
      );
    };
    if (orderType === "DINE_IN" && !tableNumber) {
      return NextResponse.json(
        { success: false, message: "Nomor meja wajib diisi." },
        { status: 400 }
      );
    }

    if (
      (orderType === "DINE_IN" && paymentMethod !== "CASH") ||
      (orderType === "DELIVERY" &&
        !["BANK_TRANSFER", "GOPAY", "MIDTRANS"].includes(paymentMethod))
    ) {
      return NextResponse.json(
        { success: false, message: "Metode pembayaran tidak sesuai." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || !body.items.length) {
      return NextResponse.json(
        { success: false, message: "Keranjang kosong." },
        { status: 400 }
      );
    }

    const requested = new Map();

    for (const item of body.items) {
      const id = Number(item.id);
      const qty = Number(item.qty);

      if (
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        !Number.isSafeInteger(qty) ||
        qty <= 0
      ) {
        return NextResponse.json(
          { success: false, message: "Item pesanan tidak valid." },
          { status: 400 }
        );
      }

      requested.set(id, (requested.get(id) || 0) + qty);
    }

    const foods = await prisma.food.findMany({
      where: {
        id: { in: [...requested.keys()] },
        isAvailable: true
      }
    });

    if (foods.length !== requested.size) {
      return NextResponse.json(
        { success: false, message: "Ada menu yang sudah tidak tersedia." },
        { status: 400 }
      );
    }

    const foodMap = new Map(foods.map(f => [f.id, f]));
  let subtotal = 0;

  const orderItems = [...requested.entries()].map(([id, qty]) => {
    const food = foodMap.get(id);

    if (food.stock < qty) {
      throw new Error(`Stok ${food.name} tidak mencukupi.`);
    }

    subtotal += food.price * qty;

    return {
      foodId: food.id,
      foodName: food.name,
      unitPrice: food.price,
      quantity: qty,
      lineTotal: food.price * qty,
      imageUrl: food.imageUrl
    };
  });

  const deliveryFee =
    orderType === "DELIVERY" && subtotal < 150000
      ? 15000
      : 0;

  // =====================================
  // VALIDASI VOUCHER CUSTOMER
  // =====================================

  let voucher = null;
  let discountAmount = 0;
  const voucherCheckedAt = new Date();

  if (voucherCode) {
    voucher = await prisma.voucher.findUnique({
      where: { code: voucherCode }
    });

    if (
      !voucher ||
      !voucher.isActive ||
      voucher.startsAt > voucherCheckedAt ||
      voucher.expiresAt < voucherCheckedAt
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Voucher tidak valid atau sudah kedaluwarsa."
        },
        { status: 400 }
      );
    }

    if (
      voucher.usageLimit !== null &&
      voucher.usedCount >= voucher.usageLimit
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Kuota voucher sudah habis."
        },
        { status: 400 }
      );
    }

    if (subtotal < voucher.minimumPurchase) {
      return NextResponse.json(
        {
          success: false,
          message: `Minimum pembelian voucher adalah Rp${voucher.minimumPurchase.toLocaleString("id-ID")}.`
        },
        { status: 400 }
      );
    }

    let calculatedDiscount =
      voucher.discountType === "PERCENTAGE"
        ? Math.floor(subtotal * voucher.discountValue / 100)
        : voucher.discountValue;

    if (voucher.maximumDiscount !== null) {
      calculatedDiscount = Math.min(
        calculatedDiscount,
        voucher.maximumDiscount
      );
    }

    discountAmount = Math.min(
      subtotal,
      Math.max(0, calculatedDiscount)
    );
  }

  const total = subtotal + deliveryFee - discountAmount;



    const order = await prisma.$transaction(async tx => {

      for (const item of orderItems) {
        const food = foodMap.get(item.foodId);

        const updated = await tx.food.updateMany({
          where: {
            id: item.foodId,
            stock: { gte: item.quantity },
            isAvailable: true
          },
          data: {
            stock: { decrement: item.quantity },
            ...(food.stock === item.quantity
              ? { isAvailable: false }
              : {})
          }
        });

        if (!updated.count) {
          throw new Error(`Stok ${food.name} tidak mencukupi.`);
        }
      }


      // CATAT PENGGUNAAN VOUCHER SECARA ATOMIK
      if (voucher) {

        const voucherUsage = await tx.voucher.updateMany({
          where: {
            id: voucher.id,
            code: voucher.code,
            isActive: true,
            startsAt: { lte: voucherCheckedAt },
            expiresAt: { gte: voucherCheckedAt },
            minimumPurchase: voucher.minimumPurchase,
            discountType: voucher.discountType,
            discountValue: voucher.discountValue,
            maximumDiscount: voucher.maximumDiscount,
            usageLimit: voucher.usageLimit,
            ...(voucher.usageLimit !== null
              ? { usedCount: { lt: voucher.usageLimit } }
              : {})
          },
          data: {
            usedCount: { increment: 1 }
          }
        });

        if (!voucherUsage.count) {
          throw new Error(
            "Voucher sudah habis atau tidak lagi berlaku. Silakan pilih voucher lain."
          );
        }
      }

      return tx.order.create({
        data: {
          orderCode: `MK-${Date.now()}-${randomUUID().slice(0, 8)}`,
          orderType,
          status: "PENDING_CONFIRMATION",

          customerId: user.id,
          customerName: name,
          customerPhone: phone,
          customerEmail: user.email,

          recipientName: orderType === "DELIVERY" ? name : null,
          recipientPhone: orderType === "DELIVERY" ? phone : null,

          deliveryAddress: orderType === "DELIVERY" ? address : null,
          tableNumber: orderType === "DINE_IN" ? tableNumber : null,

          // SIMPAN CATATAN PESANAN
          notesForKitchen: notesForKitchen || null,
          notesForCourier: notesForCourier || null,

          subtotal,
          deliveryFee,
          discountAmount,
          total,
          voucherId: voucher?.id ?? null,

  items: {
            create: orderItems
          },



          payment: {
  create: {
    method: paymentMethod,
    status: "PENDING",
    amount: total,
    paidAt: null
  }
},

          // SIMPAN RIWAYAT STATUS AWAL
          statusHistory: {
            create: {
              status: "PENDING_CONFIRMATION",
              note: "Pesanan dibuat dan menunggu konfirmasi restoran."
            }
          },

          // NOTIFIKASI AWAL CUSTOMER
          notifications: {
            create: {
              userId: user.id,
              title: "Pesanan diterima",
              message: "Pesanan kamu berhasil dibuat dan sedang menunggu konfirmasi restoran."
            }
          }

        },
        include: {
          items: true,
          payment: true,
          statusHistory: {
            orderBy: {
              createdAt: "asc"
            }
          },
          notifications: true
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Pesanan berhasil dibuat.",
      data: order
    }, { status: 201 });

  } catch (error) {
    console.error("POST orders:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Gagal membuat pesanan."
      },
      { status: 400 }
    );
  }
}


export async function PATCH(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Silakan login." },
        { status: 401 }
      );
    }

        if (!["ADMIN", "CUSTOMER"].includes(user.role)) {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const id = String(body.id || "").trim();
    const status = body.status;
    const paymentStatus = body.paymentStatus;

    const validStatuses = [
      "PENDING_CONFIRMATION",
      "PROCESSING",
      "PREPARING",
      "OUT_FOR_DELIVERY",
      "COMPLETED",
      "CANCELLED"
    ];

    const validPayments = [
      "PENDING",
      "PAID",
      "FAILED",
      "REFUNDED"
    ];

    if (!id || (!status && !paymentStatus)) {
      return NextResponse.json(
        { success: false, message: "Data tidak lengkap." },
        { status: 400 }
      );
    }

    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, message: "Status pesanan tidak valid." },
        { status: 400 }
      );
    }

    if (paymentStatus && !validPayments.includes(paymentStatus)) {
      return NextResponse.json(
        { success: false, message: "Status pembayaran tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { payment: true }
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    // CUSTOMER hanya boleh membatalkan pesanan miliknya sendiri
if (user.role === "CUSTOMER") {
  if (existing.customerId !== user.id) {
    return NextResponse.json(
      {
        success: false,
        message: "Kamu tidak memiliki akses ke pesanan ini."
      },
      { status: 403 }
    );
  }

  if (status !== "CANCELLED" || paymentStatus) {
    return NextResponse.json(
      {
        success: false,
        message: "Customer hanya diizinkan membatalkan pesanan."
      },
      { status: 403 }
    );
  }

    if (existing.status !== "PENDING_CONFIRMATION") {
      return NextResponse.json(
        {
          success: false,
          message: "Pesanan hanya bisa dibatalkan sebelum diproses admin."
        },
        { status: 400 }
      );
    }
  }

    if (paymentStatus && !existing.payment) {
      return NextResponse.json(
        { success: false, message: "Pembayaran tidak ditemukan." },
        { status: 404 }
      );
    }

const allowedNextStatus = {
  PENDING_CONFIRMATION: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["PREPARING", "CANCELLED"],
  PREPARING: existing.orderType === "DELIVERY"
  ? ["OUT_FOR_DELIVERY", "CANCELLED"]
  : ["COMPLETED", "CANCELLED"],
  OUT_FOR_DELIVERY: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: []
};

if (
  status &&
  status !== existing.status &&
  !allowedNextStatus[existing.status]?.includes(status)
) {
  return NextResponse.json(
    {
      success: false,
      message: "Perubahan status tidak sesuai urutan proses pesanan."
    },
    { status: 400 }
  );
}

// PESAN NOTIFIKASI BERDASARKAN STATUS
const statusNotification = {
  PROCESSING: {
    title: "Pesanan dikonfirmasi",
    message: `Pesanan ${existing.orderCode} telah dikonfirmasi restoran.`
  },

  PREPARING: {
    title: "Pesanan sedang disiapkan",
    message: `Pesanan ${existing.orderCode} sedang disiapkan oleh dapur.`
  },

  OUT_FOR_DELIVERY: {
    title: "Pesanan sedang diantar",
    message: `Pesanan ${existing.orderCode} sedang dalam perjalanan.`
  },

  COMPLETED: {
    title: "Pesanan selesai",
    message: `Pesanan ${existing.orderCode} telah selesai. Terima kasih sudah memesan.`
  },

  CANCELLED: {
    title: "Pesanan dibatalkan",
    message: `Pesanan ${existing.orderCode} telah dibatalkan.`
  }
};

const updated = await prisma.$transaction(async tx => {
  // Update status hanya jika benar-benar berubah
  if (status && status !== existing.status) {
    const changed = await tx.order.updateMany({
      where: {
        id,
        status: existing.status
      },
      data: { status }
    });

    if (changed.count !== 1) {
      throw new Error("STATUS_CONFLICT");
    }

    // SIMPAN RIWAYAT PERUBAHAN STATUS
const notificationInfo = statusNotification[status];

await tx.orderStatusHistory.create({
  data: {
    orderId: id,
    status,
    note: notificationInfo.message
  }
});

// BUAT NOTIFIKASI CUSTOMER
await tx.notification.create({
  data: {
    userId: existing.customerId,
    orderId: id,
    title: notificationInfo.title,
    message: notificationInfo.message
  }
});

// Kembalikan stok jika pesanan dibatalkan
if (status === "CANCELLED") {
  const items = await tx.orderItem.findMany({
    where: { orderId: id },
    select: {
      foodId: true,
      quantity: true
    }
  });

  for (const item of items) {
    if (item.foodId === null) continue;

    const currentFood = await tx.food.findUnique({
      where: { id: item.foodId },
      select: { stock: true }
    });

    if (!currentFood) continue;

    await tx.food.update({
      where: { id: item.foodId },
      data: {
        stock: { increment: item.quantity },
        ...(currentFood.stock === 0
          ? { isAvailable: true }
          : {})
      }
    });
  }

  // Kembalikan kuota voucher jika pesanan dibatalkan
    if (existing.voucherId !== null) {
      await tx.voucher.updateMany({
        where: {
          id: existing.voucherId,
          usedCount: { gt: 0 }
        },
        data: {
          usedCount: { decrement: 1 }
        }
      });
    }
  }
}

  // Update pembayaran jika diminta
  if (paymentStatus) {
    await tx.payment.update({
      where: { orderId: id },
      data: {
        status: paymentStatus,
        paidAt: paymentStatus === "PAID"
          ? new Date()
          : null
      }
    });
  }

  return tx.order.findUnique({
    where: { id },
    include: {
  items: true,
  payment: true,

  // AMBIL RIWAYAT ULASAN PESANAN
  reviews: {
    select: {
      foodId: true
    }
  },

  statusHistory: {
    orderBy: {
      createdAt: "asc"
    }
  },

  notifications: true
},
  });
});


    return NextResponse.json({
      success: true,
      message: "Pesanan berhasil diperbarui.",
      data: updated
    });

} catch (error) {
  console.error("PATCH orders:", error);

  if (error.message === "STATUS_CONFLICT") {
    return NextResponse.json(
      {
        success: false,
        message: "Status pesanan sudah berubah. Silakan muat ulang data."
      },
      { status: 409 }
    );
  }

  return NextResponse.json(
    {
      success: false,
      message: error.message || "Gagal memperbarui pesanan."
    },
    { status: 500 }
  );
}
}

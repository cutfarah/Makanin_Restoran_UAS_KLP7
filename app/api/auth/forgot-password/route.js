
import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";

import { prisma } from "../../../../src/lib/prisma";
import { sendPasswordResetEmail } from "../../../../src/lib/email";

export const runtime = "nodejs";

const EMAIL_PATTERN =
  /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;

const SUCCESS_MESSAGE =
  "Jika email terdaftar, instruksi reset password akan dikirim.";

export async function POST(request) {
  try {
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Format permintaan tidak valid.",
        },
        { status: 400 }
      );
    }

    const email =
      typeof body?.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    // Validasi email
    if (
      !EMAIL_PATTERN.test(email) ||
      email.length > 254
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Format email tidak valid.",
        },
        { status: 400 }
      );
    }

    // Periksa konfigurasi URL aplikasi
    const appUrl = process.env.APP_URL;

    if (!appUrl) {
      throw new Error("APP_URL belum dikonfigurasi.");
    }

    const baseUrl = new URL(appUrl);

    // Cari customer berdasarkan email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    // Jangan mengungkap apakah email terdaftar
    if (
      !user ||
      user.role !== "CUSTOMER" ||
      !user.isActive
    ) {
      return NextResponse.json(
        {
          success: true,
          message: SUCCESS_MESSAGE,
        },
        { status: 200 }
      );
    }

    // Buat token acak yang aman
    const token = randomBytes(32).toString("hex");

    // Simpan hash token, bukan token aslinya
    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    // Masa berlaku token: 30 menit
    const expiresAt = new Date(
      Date.now() + 30 * 60 * 1000
    );

    // Simpan token ke database
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    // Buat link reset password
    const resetUrl = new URL(
      "/reset-password.html",
      baseUrl
    );

    resetUrl.searchParams.set("token", token);

    try {
      // Kirim email menggunakan Resend
      await sendPasswordResetEmail({
        to: user.email,
        resetUrl: resetUrl.toString(),
      });
    } catch (error) {
      // Hapus token baru jika email gagal dikirim
      await prisma.passwordResetToken.deleteMany({
        where: { tokenHash },
      }).catch(() => {});

      throw error;
    }

    // Hapus token reset lama setelah email berhasil dikirim
    await prisma.passwordResetToken.deleteMany({
      where: {
        userId: user.id,
        tokenHash: {
          not: tokenHash,
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: SUCCESS_MESSAGE,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );

  } catch (error) {
    console.error("Forgot Password API error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Permintaan reset password belum dapat diproses. Silakan coba lagi.",
      },
      { status: 500 }
    );
  }
}
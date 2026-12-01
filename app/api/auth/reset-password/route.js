
import { NextResponse } from "next/server";
import { createHash } from "node:crypto";

import { prisma } from "../../../../src/lib/prisma";
import { hashPassword } from "../../../../src/lib/auth";

export const runtime = "nodejs";

const INVALID_MESSAGE =
  "Link reset password tidak valid atau sudah kedaluwarsa.";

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

    const token =
      typeof body?.token === "string" ? body.token : "";

    const password =
      typeof body?.password === "string"
        ? body.password
        : "";

    const confirmPassword =
      typeof body?.confirmPassword === "string"
        ? body.confirmPassword
        : "";

    // Validasi token
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return NextResponse.json(
        { success: false, message: INVALID_MESSAGE },
        { status: 400 }
      );
    }

    // Validasi password
    const passwordBytes =
      new TextEncoder().encode(password).length;

    if (password.length < 8 || passwordBytes > 72) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password minimal 8 karakter dan maksimal 72 byte.",
        },
        { status: 400 }
      );
    }

    // Validasi konfirmasi password
    if (password !== confirmPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Konfirmasi password tidak cocok.",
        },
        { status: 400 }
      );
    }

    // Hash token untuk pencarian database
    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    const now = new Date();

    // Periksa token
    const resetToken =
      await prisma.passwordResetToken.findUnique({
        where: { tokenHash },
      });

    if (
      !resetToken ||
      resetToken.usedAt ||
      resetToken.expiresAt <= now
    ) {
      return NextResponse.json(
        { success: false, message: INVALID_MESSAGE },
        { status: 400 }
      );
    }

    // Hash password baru
    const passwordHash = await hashPassword(password);

    // Update password dan token secara transaksional
    const updated = await prisma.$transaction(
      async (tx) => {
        const claimed =
          await tx.passwordResetToken.updateMany({
            where: {
              id: resetToken.id,
              usedAt: null,
              expiresAt: { gt: now },
            },
            data: {
              usedAt: now,
            },
          });

        // Mencegah token digunakan dua kali
        if (claimed.count !== 1) {
          return false;
        }

        await tx.user.update({
          where: { id: resetToken.userId },
          data: { passwordHash },
        });

        // Nonaktifkan token reset lain milik pengguna
        await tx.passwordResetToken.updateMany({
          where: {
            userId: resetToken.userId,
            usedAt: null,
          },
          data: {
            usedAt: now,
          },
        });

        return true;
      }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, message: INVALID_MESSAGE },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Password berhasil diubah. Silakan login kembali.",
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );

  } catch (error) {
    console.error("Reset Password API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengatur ulang password.",
      },
      { status: 500 }
    );
  }
}
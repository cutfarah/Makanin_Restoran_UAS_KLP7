import { NextResponse } from "next/server";
import {
  clearSession,
  getCurrentUser
} from "../../../../src/lib/auth";
import { logAudit } from "../../../../src/lib/logger";

export const runtime = "nodejs";

export async function POST() {
  try {
    // Ambil pengguna sebelum session dihapus
    const user = await getCurrentUser();

    // Hapus session pengguna
    await clearSession();

    // Catat aktivitas logout
    if (user) {
      await logAudit({
        userId: user.id,
        action: "LOGOUT",
        entity: "User",
        entityId: user.id,
        details: {
          role: user.role
        }
      });
    }

    return NextResponse.json({
      success: true,
      message: "Logout berhasil.",
    });

  } catch (error) {
    console.error("Logout API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal melakukan logout.",
      },
      { status: 500 }
    );
  }
}
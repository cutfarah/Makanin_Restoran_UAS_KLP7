
import midtransClient from "midtrans-client";
import {
  createHash,
  timingSafeEqual
} from "node:crypto";

// =====================================
// MIDTRANS SNAP CONFIGURATION
// =====================================

export function getMidtransSnap() {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  const clientKey = process.env.MIDTRANS_CLIENT_KEY;

  const isProduction =
    process.env.MIDTRANS_IS_PRODUCTION === "true";

  if (!serverKey || !clientKey) {
    throw new Error(
      "Konfigurasi Midtrans Server Key atau Client Key belum lengkap."
    );
  }

  return new midtransClient.Snap({
    isProduction,
    serverKey,
    clientKey
  });
}

// =====================================
// VERIFY MIDTRANS NOTIFICATION
// =====================================

export function verifyMidtransSignature(notification) {
  const signatureSecret =
    process.env.MIDTRANS_SIGNATURE_KEY;

  if (!signatureSecret) {
    throw new Error(
      "MIDTRANS_SIGNATURE_KEY belum dikonfigurasi."
    );
  }

  const {
    order_id,
    status_code,
    gross_amount,
    signature_key
  } = notification || {};

  if (
    !order_id ||
    !status_code ||
    gross_amount === undefined ||
    gross_amount === null ||
    typeof signature_key !== "string" ||
    !/^[a-f0-9]{128}$/i.test(signature_key)
  ) {
    return false;
  }

  const expectedSignature = createHash("sha512")
    .update(
      `${order_id}${status_code}${gross_amount}${signatureSecret}`,
      "utf8"
    )
    .digest("hex");

  const receivedBuffer = Buffer.from(
    signature_key,
    "hex"
  );

  const expectedBuffer = Buffer.from(
    expectedSignature,
    "hex"
  );

  return (
    receivedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(receivedBuffer, expectedBuffer)
  );
}

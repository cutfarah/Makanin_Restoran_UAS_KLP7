
import { Resend } from "resend";

export async function sendPasswordResetEmail({
  to,
  resetUrl,
}) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY belum dikonfigurasi.");
  }

  const resend = new Resend(apiKey);

  const { data, error } = await resend.emails.send({
    from: "Makanin <onboarding@resend.dev>",
    to: [to],
    subject: "Atur Ulang Password Makanin",

    html: `
      <div style="font-family: Arial; max-width: 500px; margin: auto;">
        <h2>Reset Password Makanin</h2>

        <p>
          Kami menerima permintaan untuk mengatur ulang
          password akun Makanin kamu.
        </p>

        <p>
          Klik tombol berikut untuk membuat password baru:
        </p>

        <a
          href="${resetUrl}"
          style="
            display: inline-block;
            padding: 12px 20px;
            background: #a85d35;
            color: white;
            text-decoration: none;
            border-radius: 6px;
          "
        >
          Atur Ulang Password
        </a>

        <p>
          Link ini hanya berlaku selama 30 menit
          dan hanya dapat digunakan satu kali.
        </p>

        <p>
          Jika kamu tidak meminta reset password,
          abaikan email ini.
        </p>

        <p>Tim Makanin</p>
      </div>
    `,

    text: `Atur ulang password Makanin melalui link berikut: ${resetUrl}. Link berlaku selama 30 menit.`,
  });

  if (error) {
    console.error("Resend email error:", error);
    throw new Error("Gagal mengirim email reset password.");
  }

  return data;
}
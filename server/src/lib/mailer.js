/**
 * Env-configured SMTP mailer wrapper using Nodemailer lazily when configured.
 * Never logs, prints, or returns OTP verification codes in API responses.
 */
export function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_FROM,
  );
}

export function createSupportMailer() {
  let cachedTransport = null;

  async function getTransport() {
    if (cachedTransport) {
      return cachedTransport;
    }
    const port = Number(process.env.SMTP_PORT || 587);
    const { default: nodemailer } = await import("nodemailer");
    cachedTransport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    return cachedTransport;
  }

  return {
    async sendSupportOtpEmail({ to, referenceCode, scope, code }) {
      if (!isSmtpConfigured()) {
        return { delivered: false, reason: "smtp_not_configured" };
      }

      const label = scope === "return" ? "return request" : "complaint";
      const transport = await getTransport();
      await transport.sendMail({
        from: process.env.SMTP_FROM,
        to,
        subject: `Enso Curates verification code for ${referenceCode}`,
        text: [
          `Hello,`,
          ``,
          `Use this 6-digit verification code to view the private status of your ${label} (${referenceCode}):`,
          ``,
          `${code}`,
          ``,
          `This code expires in 10 minutes and can only be used once. If you did not request this code, you can safely ignore this email.`,
          ``,
          `— Enso Curates Support`,
        ].join("\n"),
      });

      return { delivered: true };
    },
  };
}

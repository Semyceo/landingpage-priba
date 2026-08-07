function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) =>
    ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[char],
  );
}

export function quoteRequestEmail(recipientEmail, request) {
  const fullName = escapeHtml(request.fullName);
  const email = escapeHtml(request.email);
  const phone = escapeHtml(request.phone) || "—";
  const message = escapeHtml(request.message);
  const residenceLabel = escapeHtml(request.residenceLabel) || "Non précisée";
  const bloc = escapeHtml(request.bloc) || "Non précisé";
  const bienLabel = escapeHtml(request.bienLabel) || "Non précisé";

  const rows = [
    ["Nom complet", fullName],
    ["E-mail", email],
    ["Téléphone", phone],
    ["Résidence souhaitée", residenceLabel],
    ["Bloc", bloc],
    ["Bien souhaité", bienLabel],
  ]
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:10px 16px;color:#5C5B57;font-size:13px;border-bottom:1px solid #E5DED1;">${label}</td>
          <td style="padding:10px 16px;color:#1A1A1A;font-size:13px;font-weight:600;border-bottom:1px solid #E5DED1;">${value}</td>
        </tr>`,
    )
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background-color:#FAF7F2;font-family:Georgia,serif;">
        <div style="max-width:600px;margin:32px auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #E5DED1;">
          <div style="background:#1A1A1A;padding:24px 32px;">
            <p style="margin:0;color:#ffffff;font-size:20px;letter-spacing:0.05em;">PRIBA</p>
            <p style="margin:4px 0 0;color:#C0392B;font-size:13px;">Nouvelle demande de devis</p>
          </div>
          <table style="width:100%;border-collapse:collapse;">${rows}</table>
          <div style="padding:20px 32px;">
            <p style="margin:0 0 6px;color:#5C5B57;font-size:13px;">Message</p>
            <p style="margin:0;color:#1A1A1A;font-size:14px;line-height:1.6;white-space:pre-line;">${message}</p>
          </div>
        </div>
      </body>
    </html>
  `;

  return {
    to: recipientEmail,
    subject: `Nouvelle demande de devis — ${request.fullName}`,
    html,
    replyTo: request.email,
  };
}

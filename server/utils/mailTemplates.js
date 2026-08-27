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

/** Gmail ignores `white-space: pre-line` on <td>; use <br> instead. */
function toEmailText(value) {
  return escapeHtml(value).replace(/\r\n|\r|\n/g, "<br>");
}

const LABEL_WIDTH = 180;

function fieldRow(label, value) {
  return `
    <tr>
      <td valign="top" align="left" width="${LABEL_WIDTH}" style="width:${LABEL_WIDTH}px;padding:10px 16px;border-bottom:1px solid #E5DED1;color:#5C5B57;font-size:13px;font-family:Georgia,serif;line-height:1.5;">${label}</td>
      <td valign="top" align="left" style="padding:10px 16px;border-bottom:1px solid #E5DED1;color:#1A1A1A;font-size:13px;font-weight:600;font-family:Georgia,serif;line-height:1.5;">${value}</td>
    </tr>`;
}

export function quoteRequestEmail(recipientEmail, request) {
  const rows = [
    ["Nom complet", toEmailText(request.fullName)],
    ["E-mail", toEmailText(request.email)],
    ["Téléphone", toEmailText(request.phone) || "—"],
    ["Résidence souhaitée", toEmailText(request.residenceLabel) || "Non précisée"],
    ["Bloc", toEmailText(request.bloc) || "Non précisé"],
    ["Bien souhaité", toEmailText(request.bienLabel) || "Non précisé"],
    ["Message", toEmailText(request.message)],
  ]
    .map(([label, value]) => fieldRow(label, value))
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background-color:#FAF7F2;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FAF7F2;">
          <tr>
            <td align="center" style="padding:32px 16px;">
              <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;border:1px solid #E5DED1;border-radius:12px;overflow:hidden;font-family:Georgia,serif;">
                <tr>
                  <td style="background:#1A1A1A;padding:24px 32px;">
                    <p style="margin:0;color:#ffffff;font-size:20px;letter-spacing:0.05em;">PRIBA</p>
                    <p style="margin:4px 0 0;color:#C0392B;font-size:13px;">Nouvelle demande de devis</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:0;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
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

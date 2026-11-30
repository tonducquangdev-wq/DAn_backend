/**
 * Google Apps Script - Web App gửi email cho Life Planner
 * ---------------------------------------------------------
 * Dùng để gửi email "Quên mật khẩu" từ backend (Render) vì Render chặn cổng SMTP.
 *
 * CÁCH DEPLOY:
 *   1. Mở https://script.google.com -> New project -> dán code này vào Code.gs
 *   2. Deploy -> New deployment -> Type: Web app
 *      - Execute as: Me
 *      - Who has access: Anyone
 *   3. Copy URL dạng https://script.google.com/macros/s/XXXX/exec
 *   4. Dán URL vào biến môi trường GAS_WEB_APP_URL (file .env local + Render Environment)
 *
 * PAYLOAD backend gửi lên (JSON):
 *   { "to": "...", "subject": "...", "html": "...", "text": "..." }
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const { to, subject, html, text } = data;

    if (!to || !subject) {
      return ContentService.createTextOutput(
        JSON.stringify({ success: false, error: "Thiếu to hoặc subject" })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    GmailApp.sendEmail(to, subject, text || "Vui lòng xem email dưới dạng HTML", {
      htmlBody: html || "",
      name: "Life Planner"
    });

    return ContentService.createTextOutput(
      JSON.stringify({ success: true })
    ).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ success: false, error: err.toString() })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

export function buildDailyEmailHtml(args: {
  streak: number
  headline: string
  subtitle: string
}) {
  const { streak, headline, subtitle } = args
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ASCEND</title>
</head>
<body style="margin:0;padding:0;background:#0B1020;font-family:Inter,Segoe UI,sans-serif;color:#e2e8f0;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#0B1020 0%,#1a1040 50%,#0B1020 100%);padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:rgba(255,255,255,0.06);border:1px solid rgba(139,92,246,0.35);border-radius:20px;overflow:hidden;box-shadow:0 0 60px rgba(139,92,246,0.25);">
          <tr>
            <td style="padding:32px 28px;background:linear-gradient(135deg,rgba(139,92,246,0.35),rgba(6,182,212,0.25));">
              <div style="font-size:12px;letter-spacing:0.2em;text-transform:uppercase;color:#94a3b8;">ASCEND</div>
              <h1 style="margin:12px 0 0;font-size:28px;font-weight:800;color:#fff;">${headline}</h1>
              <p style="margin:12px 0 0;font-size:15px;line-height:1.6;color:#cbd5e1;">${subtitle}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="48%" style="padding:16px;border-radius:16px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.35);">
                    <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;">Current streak</div>
                    <div style="font-size:32px;font-weight:800;color:#22C55E;margin-top:4px;">${streak}d</div>
                  </td>
                  <td width="4%"></td>
                  <td width="48%" style="padding:16px;border-radius:16px;background:rgba(139,92,246,0.12);border:1px solid rgba(139,92,246,0.35);">
                    <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;">Mantra</div>
                    <div style="font-size:14px;font-weight:600;color:#fff;margin-top:8px;line-height:1.5;">Build Yourself Daily.</div>
                  </td>
                </tr>
              </table>
              <p style="margin:24px 0 0;font-size:13px;color:#94a3b8;">Don't break the chain. Open ASCEND and log today.</p>
            </td>
          </tr>
        </table>
        <p style="margin-top:20px;font-size:11px;color:#64748b;">ASCEND - discipline operating system</p>
      </td>
    </tr>
  </table>
</body>
</html>`
}

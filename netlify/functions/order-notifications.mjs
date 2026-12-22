const SITE = 'https://admirable-lollipop-0f6323.netlify.app/admin';

export default async () => {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const secret = process.env.SUPABASE_SECRET_KEY;
  const apiKey = process.env.RESEND_API_KEY;
  const recipient = process.env.ORDER_NOTIFICATION_TO;
  const from = process.env.ORDER_NOTIFICATION_FROM;
  if (!url || !secret || !apiKey || !recipient || !from) {
    console.error('Order email notification is not configured');
    return;
  }
  const headers = { apikey: secret, Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' };
  const claim = await fetch(`${url}/rest/v1/rpc/decorex_claim_order_emails`, {
    method: 'POST', headers, body: '{}', signal: AbortSignal.timeout(8000),
  });
  if (!claim.ok) throw new Error(`Cannot claim notifications (${claim.status})`);
  const rows = await claim.json();
  for (const row of rows) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': `decorex-order-${row.order_code}` },
        body: JSON.stringify({ from, to: [recipient], subject: `Đơn hàng mới ${row.order_code}`, text: `DecoreX có đơn hàng mới ${row.order_code}. Đăng nhập để kiểm tra và xử lý: ${SITE}` }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error(`Email service returned ${response.status}`);
      const saved = await fetch(`${url}/rest/v1/decorex_order_email_outbox?order_code=eq.${encodeURIComponent(row.order_code)}&sent_at=is.null`, {
        method: 'PATCH', headers, body: JSON.stringify({ sent_at: new Date().toISOString(), lease_until: null, last_error: '' }), signal: AbortSignal.timeout(8000),
      });
      if (!saved.ok) throw new Error(`Cannot save notification status (${saved.status})`);
    } catch (error) {
      console.error('Order notification failed', row.order_code, error instanceof Error ? error.message : 'unknown error');
      const next = new Date(Date.now() + Math.min(60, 2 ** Math.min(Number(row.attempts), 6)) * 60000).toISOString();
      await fetch(`${url}/rest/v1/decorex_order_email_outbox?order_code=eq.${encodeURIComponent(row.order_code)}&sent_at=is.null`, {
        method: 'PATCH', headers, body: JSON.stringify({ lease_until: null, next_attempt_at: next, last_error: 'Gửi email thất bại; hệ thống sẽ thử lại.' }), signal: AbortSignal.timeout(8000),
      }).catch(() => {});
    }
  }
};
export const config = { schedule: '* * * * *' };

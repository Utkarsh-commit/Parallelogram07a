
// netlify/functions/send-guide-email.js
// Save every customer claim before attempting email delivery.

const { sendGuideEmail } = require('./guide-mailer');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  const log = (...args) => console.log('[send-guide-email]', ...args);

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  let order;
  try {
    order = JSON.parse(event.body || '{}');
  } catch (e) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Invalid JSON body' })
    };
  }

  const { name, email, total, titles, isFree } = order;

  if (!email || !Array.isArray(titles) || titles.length === 0) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Missing email or titles' })
    };
  }

  // Rate limit: 10 requests per IP per hour.
  const { checkRateLimit, getClientIp } = require('./rate-limiter');
  const clientIp = getClientIp(event);
  const rateCheck = await checkRateLimit(
    'send-guide-email:' + clientIp,
    10,
    3600
  );

  if (!rateCheck.allowed) {
    return {
      statusCode: 429,
      headers,
      body: JSON.stringify({
        error: 'Too many requests, please slow down',
        retryAfterSeconds: rateCheck.retryAfterSeconds
      })
    };
  }

  // Save the customer record FIRST.
  const { getSafeStore } = require('./blobs-helper');
  const store = getSafeStore('orders');
  const key = email.trim().toLowerCase();

  const record = {
    id: Date.now().toString(36) +
      Math.random().toString(36).slice(2, 8),
    name: name || '',
    titles,
    total: total || 0,
    date: new Date().toISOString(),
    isFree: !!isFree,
    deliveryStatus: 'pending'
  };

  let existing = [];

  try {
    const raw = await store.get(key, { type: 'json' });
    if (Array.isArray(raw)) existing = raw;
  } catch (e) {
    // No previous record.
  }

  existing.push(record);

  try {
    await store.setJSON(key, existing);
    log('Customer record saved for', key);
  } catch (err) {
    log('FAILED to save customer record:', String(err));

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        saved: false,
        sent: false,
        error: 'Could not save customer record'
      })
    };
  }

  const updateDeliveryStatus = async (status) => {
    try {
      const rows = await store.get(key, { type: 'json' });

      if (Array.isArray(rows)) {
        const savedRecord = rows.find(
          item => item && item.id === record.id
        );

        if (savedRecord) {
          savedRecord.deliveryStatus = status;
        }

        await store.setJSON(key, rows);
      }
    } catch (err) {
      log('Could not update delivery status:', String(err));
    }
  };

  const gmailUser = process.env.GMAIL_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD;

  if (!gmailUser || !gmailPass) {
    await updateDeliveryStatus('email_not_configured');

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        saved: true,
        sent: false,
        error: 'Email provider is not configured'
      })
    };
  }

  const siteOrigin = 'https://' +
    (event.headers['x-forwarded-host'] || event.headers.host);

  try {
    const result = await sendGuideEmail({
      name,
      email,
      titles,
      total,
      isFree,
      siteOrigin,
      log: (...args) => log(...args)
    });

    if (!result.ok) {
      await updateDeliveryStatus('failed');

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          saved: true,
          sent: false,
          ...result
        })
      };
    }

    await updateDeliveryStatus('sent');

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        saved: true,
        sent: true,
        delivered: result.delivered,
        skipped: result.skipped
      })
    };

  } catch (err) {
    log('Email delivery threw:', String(err));
    await updateDeliveryStatus('failed');

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        saved: true,
        sent: false,
        error: 'Email delivery failed'
      })
    };
  }
};

import { Hono } from 'hono';
import { EmailMessage } from 'cloudflare:email';
import { createMimeMessage } from 'mimetext';
import PostalMime from 'postal-mime';
import { Env, Variables } from '../types';
import { formatEmailForResponse, generateUUID, getCurrentTimestamp, calculateExpirationTimestamp } from '../utils';
import { requireAuth } from '../middleware';

export const emailRoutes = new Hono<{ Bindings: Env; Variables: Variables }>();

// Get all emails for the current user (across all addresses)
emailRoutes.get('/', requireAuth, async (c) => {
  const user = c.get('user');
  const addressId = c.req.query('address_id');
  const countOnly = c.req.query('count_only') === 'true';

  try {
    let query;
    let params;

    if (countOnly) {
      if (addressId) {
        // Verify ownership
        const address = await c.env.DB.prepare(
          'SELECT id FROM email_addresses WHERE id = ? AND user_id = ?'
        ).bind(addressId, user.id).first();

        if (!address) return c.json({ count: 0 });

        query = 'SELECT COUNT(*) as count FROM emails WHERE address_id = ?';
        params = [addressId];
      } else {
        query = `SELECT COUNT(*) as count
                 FROM emails e
                 INNER JOIN email_addresses ea ON e.address_id = ea.id
                 WHERE ea.user_id = ?`;
        params = [user.id];
      }

      const result = await c.env.DB.prepare(query).bind(...params).first<{ count: number }>();
      return c.json({ count: result?.count || 0 });
    }

    if (addressId) {
      // Verify ownership of the specific address
      const address = await c.env.DB.prepare(
        'SELECT id FROM email_addresses WHERE id = ? AND user_id = ?'
      ).bind(addressId, user.id).first();

      if (!address) {
        return c.json({ error: 'Email address not found or unauthorized' }, 404);
      }

      query = `SELECT e.id, e.from_address, e.to_address, e.subject, e.received_at, e.expires_at, e.is_read, SUBSTR(e.body_text, 1, 140) as snippet, e.headers
               FROM emails e
               WHERE e.address_id = ? ORDER BY e.received_at DESC LIMIT 100`;
      params = [addressId];
    } else {
      // Get all emails for all user's addresses
      query = `SELECT e.id, e.from_address, e.to_address, e.subject, e.received_at, e.expires_at, e.is_read, SUBSTR(e.body_text, 1, 140) as snippet, e.headers
               FROM emails e
               INNER JOIN email_addresses ea ON e.address_id = ea.id
               WHERE ea.user_id = ? ORDER BY e.received_at DESC LIMIT 100`;
      params = [user.id];
    }

    const emails = await c.env.DB.prepare(query).bind(...params).all();

    const formattedList = emails.results.map((e: any) => {
      let hasAttachments = 0;
      if (e.headers && typeof e.headers === 'string') {
        if (e.headers.includes('"attachments"') || e.headers.includes('"has_attachments":1') || e.headers.includes('Content-Disposition') || e.headers.includes('attachment')) {
          hasAttachments = 1;
        }
      }
      return {
        id: e.id,
        from_address: e.from_address,
        to_address: e.to_address,
        subject: e.subject,
        received_at: e.received_at,
        expires_at: e.expires_at,
        is_read: e.is_read,
        snippet: e.snippet,
        has_attachments: hasAttachments,
      };
    });

    return c.json({ emails: formattedList });
  } catch (error) {
    return c.json({ error: 'Failed to fetch emails' }, 500);
  }
});

// Get all emails for a specific email address (Legacy/Specific route)
emailRoutes.get('/address/:addressId', requireAuth, async (c) => {
  const user = c.get('user');
  const addressId = c.req.param('addressId');

  try {
    // Verify ownership
    const address = await c.env.DB.prepare(
      'SELECT id FROM email_addresses WHERE id = ? AND user_id = ?'
    ).bind(addressId, user.id).first();

    if (!address) {
      return c.json({ error: 'Email address not found or unauthorized' }, 404);
    }

    // Get emails
    const emails = await c.env.DB.prepare(
      `SELECT id, from_address, to_address, subject, received_at, expires_at, is_read, SUBSTR(body_text, 1, 140) as snippet, headers
       FROM emails WHERE address_id = ? ORDER BY received_at DESC LIMIT 100`
    ).bind(addressId).all();

    // Get send permission status
    const permission = await c.env.DB.prepare(
      'SELECT status FROM send_permissions WHERE address_id = ?'
    ).bind(addressId).first();

    const formattedList = emails.results.map((e: any) => {
      let hasAttachments = 0;
      if (e.headers && typeof e.headers === 'string') {
        if (e.headers.includes('"attachments"') || e.headers.includes('"has_attachments":1') || e.headers.includes('Content-Disposition') || e.headers.includes('attachment')) {
          hasAttachments = 1;
        }
      }
      return {
        id: e.id,
        from_address: e.from_address,
        to_address: e.to_address,
        subject: e.subject,
        received_at: e.received_at,
        expires_at: e.expires_at,
        is_read: e.is_read,
        snippet: e.snippet,
        has_attachments: hasAttachments,
      };
    });

    return c.json({
      emails: formattedList,
      send_permission_status: permission ? (permission as any).status : null
    });
  } catch (error) {
    return c.json({ error: 'Failed to fetch emails' }, 500);
  }
});

// Get a specific email by ID
emailRoutes.get('/:emailId', requireAuth, async (c) => {
  const user = c.get('user');
  const emailId = c.req.param('emailId');

  try {
    // Get email with ownership verification
    const email = await c.env.DB.prepare(
      `SELECT e.* FROM emails e
       INNER JOIN email_addresses ea ON e.address_id = ea.id
       WHERE e.id = ? AND ea.user_id = ?`
    ).bind(emailId, user.id).first();

    if (!email) {
      return c.json({ error: 'Email not found' }, 404);
    }

    let attachments: any[] = [];

    // 1. Check if headers contains saved sent attachments
    try {
      if ((email as any).headers) {
        const parsedHeaders = JSON.parse((email as any).headers);
        if (parsedHeaders.attachments && Array.isArray(parsedHeaders.attachments) && parsedHeaders.attachments.length > 0) {
          attachments = parsedHeaders.attachments.map((a: any) => ({
            filename: a.filename || 'attachment',
            mimeType: a.mimeType || a.contentType || 'application/octet-stream',
            size: a.size || (a.content ? Math.round(a.content.length * 0.75) : (a.data ? Math.round(a.data.length * 0.75) : 0)),
            disposition: a.disposition || 'attachment',
            content: a.content || a.data || '',
          }));
        }
      }
    } catch (e) {}

    // 2. If no attachments from headers and raw_email exists, parse with PostalMime
    if (attachments.length === 0 && (email as any).raw_email) {
      try {
        const parsed = await PostalMime.parse((email as any).raw_email, { attachmentEncoding: 'base64' });
        if (parsed.attachments && parsed.attachments.length > 0) {
          attachments = parsed.attachments.map((att: any) => {
            const contentStr = typeof att.content === 'string' ? att.content : '';
            return {
              filename: att.filename || (att.mimeType?.startsWith('image/') ? 'photo.png' : 'attachment'),
              mimeType: att.mimeType || 'application/octet-stream',
              disposition: att.disposition || 'attachment',
              size: contentStr ? Math.round(contentStr.length * 0.75) : 0,
              content: contentStr,
              contentId: att.contentId || undefined,
            };
          });
        }
      } catch (err) {
        console.error('Failed to parse attachments with PostalMime:', err);
      }
    }

    return c.json({
      email: {
        ...formatEmailForResponse(email),
        attachments: attachments,
        has_attachments: attachments.length > 0 ? 1 : 0
      }
    });
  } catch (error) {
    return c.json({ error: 'Failed to fetch email' }, 500);
  }
});

// Delete an email
emailRoutes.delete('/:emailId', requireAuth, async (c) => {
  const user = c.get('user');
  const emailId = c.req.param('emailId');

  try {
    // Verify ownership
    const email = await c.env.DB.prepare(
      `SELECT e.id FROM emails e
       INNER JOIN email_addresses ea ON e.address_id = ea.id
       WHERE e.id = ? AND ea.user_id = ?`
    ).bind(emailId, user.id).first();

    if (!email) {
      return c.json({ error: 'Email not found' }, 404);
    }

    await c.env.DB.prepare('DELETE FROM emails WHERE id = ?').bind(emailId).run();

    return c.json({ success: true, message: 'Email deleted' });
  } catch (error) {
    return c.json({ error: 'Failed to delete email' }, 500);
  }
});

// Request permission to send emails from an address
emailRoutes.post('/address/:addressId/request-send', requireAuth, async (c) => {
  const user = c.get('user');
  const addressId = c.req.param('addressId');

  try {
    // Verify ownership
    const address = await c.env.DB.prepare(
      'SELECT id FROM email_addresses WHERE id = ? AND user_id = ?'
    ).bind(addressId, user.id).first();

    if (!address) {
      return c.json({ error: 'Email address not found' }, 404);
    }

    // Check if request already exists
    const existing = await c.env.DB.prepare(
      'SELECT id, status FROM send_permissions WHERE address_id = ?'
    ).bind(addressId).first();

    if (existing) {
      return c.json({
        message: 'Request already exists',
        status: (existing as any).status
      });
    }

    // Create permission request
    const permissionId = generateUUID();
    const now = getCurrentTimestamp();

    await c.env.DB.prepare(
      'INSERT INTO send_permissions (id, address_id, status, requested_at) VALUES (?, ?, ?, ?)'
    ).bind(permissionId, addressId, 'pending', now).run();

    return c.json({
      success: true,
      permission: {
        id: permissionId,
        status: 'pending',
        requested_at: now,
      },
    });
  } catch (error) {
    return c.json({ error: 'Failed to request send permission' }, 500);
  }
});

async function saveSentEmail(
  db: D1Database,
  addressId: string,
  from: string,
  to: string,
  subject?: string,
  text?: string,
  html?: string,
  attachments?: any[]
) {
  try {
    const emailId = generateUUID();
    const now = getCurrentTimestamp();
    const ttlSetting = await db
      .prepare('SELECT value FROM settings WHERE key = ?')
      .bind('email_ttl_days')
      .first<{ value: string }>();
    const ttlDays = ttlSetting ? parseInt(ttlSetting.value) : 30;
    const expiresAt = calculateExpirationTimestamp(ttlDays);

    const hasAttachments = attachments && attachments.length > 0 ? 1 : 0;
    const headersData = {
      from,
      to,
      subject,
      sent: true,
      date: new Date().toISOString(),
      has_attachments: hasAttachments,
      attachments: attachments && attachments.length > 0
        ? attachments.map((a: any) => ({
            filename: a.filename || 'attachment',
            mimeType: a.contentType || a.mimeType || 'application/octet-stream',
            size: a.size || (a.data ? Math.round(a.data.length * 0.75) : 0),
            content: a.data || a.content || '',
          }))
        : [],
    };

    await db
      .prepare(
        `INSERT INTO emails (
          id, address_id, from_address, to_address, subject, 
          body_text, body_html, headers, raw_email, received_at, expires_at, is_read
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        emailId,
        addressId,
        from,
        to,
        subject || '(No Subject)',
        text || '',
        html || (text ? text.replace(/\n/g, '<br>') : ''),
        JSON.stringify(headersData),
        null,
        now,
        expiresAt,
        1
      )
      .run();
  } catch (err) {
    console.error('Failed to record sent email in database:', err);
  }
}

// Send an email (requires approved permission)
emailRoutes.post('/send', requireAuth, async (c) => {
  const user = c.get('user');
  const body = await c.req.json();
  const { from, to, subject, text, html, attachments } = body;

  try {
    // Verify from address ownership
    const address = await c.env.DB.prepare(
      'SELECT id FROM email_addresses WHERE address = ? AND user_id = ?'
    ).bind(from, user.id).first();

    if (!address) {
      return c.json({ error: 'From address not found or unauthorized' }, 404);
    }

    // Check send permission
    const permission = await c.env.DB.prepare(
      'SELECT status FROM send_permissions WHERE address_id = ? AND status = ?'
    ).bind((address as any).id, 'approved').first();

    if (!permission) {
      return c.json({ error: 'Send permission not approved for this address' }, 403);
    }

    // Check if Resend is configured (either in environment variables or in DB settings)
    let resendKey = c.env.RESEND_API_KEY;
    if (!resendKey) {
      const dbKey = await c.env.DB.prepare(
        'SELECT value FROM settings WHERE key = ?'
      ).bind('resend_api_key').first<{ value: string }>();
      if (dbKey?.value && dbKey.value.trim().length > 0) {
        resendKey = dbKey.value.trim();
      }
    }

    // 1. If Resend API Key is configured, use Resend to send to ANY email address!
    if (resendKey) {
      try {
        const resendPayload: any = {
          from: from,
          to: [to],
          subject: subject || '(No Subject)',
          text: text || undefined,
          html: html || undefined,
        };

        if (attachments && Array.isArray(attachments) && attachments.length > 0) {
          resendPayload.attachments = attachments.map((a: any) => ({
            filename: a.filename || 'attachment',
            content: a.data || a.content,
          }));
        }

        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(resendPayload),
        });

        const resendData = await resendRes.json() as any;
        if (!resendRes.ok) {
          const errMsg = resendData?.message || resendData?.error || 'Failed to send via Resend';
          return c.json({ error: `Resend error: ${errMsg}` }, 400);
        }

        await saveSentEmail(c.env.DB, (address as any).id, from, to, subject, text, html, attachments);
        return c.json({ success: true, message: 'Email sent successfully via Resend' });
      } catch (resendError: any) {
        console.error('Resend send error:', resendError);
        return c.json({ error: `Resend error: ${resendError?.message || 'Failed to send email'}` }, 500);
      }
    }

    // 2. Otherwise, fall back to Cloudflare's native SEND_EMAIL
    try {
      const msg = createMimeMessage();
      msg.setSender({ addr: from });
      msg.setRecipient(to);
      msg.setSubject(subject || '');

      if (text) {
        msg.addMessage({
          contentType: 'text/plain',
          data: text,
        });
      }

      if (html) {
        msg.addMessage({
          contentType: 'text/html',
          data: html,
        });
      }

      if (!text && !html) {
        msg.addMessage({
          contentType: 'text/plain',
          data: '',
        });
      }

      if (attachments && Array.isArray(attachments) && attachments.length > 0) {
        for (const att of attachments) {
          msg.addAttachment({
            filename: att.filename || 'attachment',
            contentType: att.contentType || 'application/octet-stream',
            data: att.data || att.content,
          });
        }
      }

      const emailMessage = new EmailMessage(from, to, msg.asRaw());
      await c.env.SEND_EMAIL.send(emailMessage);

      await saveSentEmail(c.env.DB, (address as any).id, from, to, subject, text, html, attachments);
      return c.json({ success: true, message: 'Email sent' });
    } catch (sendError: any) {
      console.error('Email send error:', sendError);
      let errMsg = sendError?.message || 'Failed to send email';
      if (errMsg.includes('not a verified address')) {
        errMsg += ' (Cloudflare Free only allows sending to verified destinations. To send to ANY address, add a free Resend API key in Admin Settings!)';
      }
      return c.json({ error: errMsg }, 500);
    }
  } catch (error: any) {
    return c.json({ error: error?.message || 'Failed to process send request' }, 500);
  }
});

// Mark an email as read
emailRoutes.post('/:emailId/mark-read', requireAuth, async (c) => {
  const user = c.get('user');
  const emailId = c.req.param('emailId');

  try {
    // Verify ownership
    const email = await c.env.DB.prepare(
      `SELECT e.id FROM emails e
       INNER JOIN email_addresses ea ON e.address_id = ea.id
       WHERE e.id = ? AND ea.user_id = ?`
    ).bind(emailId, user.id).first();

    if (!email) {
      return c.json({ error: 'Email not found' }, 404);
    }

    // Mark as read
    const now = getCurrentTimestamp();
    await c.env.DB.prepare(
      'UPDATE emails SET is_read = 1, read_at = ? WHERE id = ?'
    ).bind(now, emailId).run();

    return c.json({ success: true, message: 'Email marked as read' });
  } catch (error) {
    return c.json({ error: 'Failed to mark email as read' }, 500);
  }
});

// Mark an email as unread
emailRoutes.post('/:emailId/mark-unread', requireAuth, async (c) => {
  const user = c.get('user');
  const emailId = c.req.param('emailId');

  try {
    // Verify ownership
    const email = await c.env.DB.prepare(
      `SELECT e.id FROM emails e
       INNER JOIN email_addresses ea ON e.address_id = ea.id
       WHERE e.id = ? AND ea.user_id = ?`
    ).bind(emailId, user.id).first();

    if (!email) {
      return c.json({ error: 'Email not found' }, 404);
    }

    // Mark as unread
    await c.env.DB.prepare(
      'UPDATE emails SET is_read = 0, read_at = NULL WHERE id = ?'
    ).bind(emailId).run();

    return c.json({ success: true, message: 'Email marked as unread' });
  } catch (error) {
    return c.json({ error: 'Failed to mark email as unread' }, 500);
  }
});

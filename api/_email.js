// Envio pelo NovaMail (API compatível com Resend) com o e-mail profissional da Margareth.
export const RESEND_FROM = String(process.env.EMAIL_FROM || 'Margareth Almeida <contato@mail.neuromargareth.com.br>').trim();
export const EMAIL_REPLY_TO = String(process.env.EMAIL_REPLY_TO || 'contato@neuromargareth.com.br').trim();
export const EMAIL_API_URL = String(process.env.EMAIL_API_URL || 'https://api.novamail.nexaclouds.online').trim().replace(/\/$/, '');

function escapeHtml(value) {
  return String(value || '').replace(/[&<>'"]/g, (char) => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;',
  }[char]));
}

export function buildLibraryEmail({ name, offerName, libraryUrl, preview = false }) {
  const safeName = escapeHtml(name || 'Cliente');
  const safeOffer = escapeHtml(offerName || 'Apostilas Margareth Almeida');
  const safeUrl = escapeHtml(libraryUrl);
  const previewLabel = preview
    ? '<div style="margin:0 0 18px;padding:12px 16px;border-radius:12px;background:#fff3cd;color:#624b00;font-size:13px;font-weight:700">ENVIO DE TESTE — esta mensagem mostra o modelo recebido pelo comprador.</div>'
    : '';

  const subject = preview
    ? `Prévia do e-mail de compra — ${offerName || 'Apostilas Margareth Almeida'}`
    : `Sua biblioteca está liberada — ${offerName || 'Apostilas Margareth Almeida'}`;

  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#fff8f3;font-family:Arial,sans-serif;color:#18283d"><div style="max-width:680px;margin:0 auto;padding:24px"><div style="background:#09274b;color:#fff;padding:30px;border-radius:22px 22px 0 0"><p style="margin:0 0 8px;color:#f3b69a;font-size:12px;font-weight:700;letter-spacing:.12em">COMPRA APROVADA EM APOSTILA-PROMO.NEUROMARGARETH.COM.BR</p><h1 style="margin:0;font-family:Georgia,serif;font-size:34px;line-height:1.1">Sua biblioteca está liberada.</h1></div><div style="background:#fff;padding:30px;border:1px solid rgba(9,39,75,.12);border-top:0;border-radius:0 0 22px 22px">${previewLabel}<p>Olá, <strong>${safeName}</strong>.</p><p>Recebemos a confirmação do pagamento de <strong>${safeOffer}</strong>, realizado no site <strong>apostila-promo.neuromargareth.com.br</strong>.</p><p>Em um único lugar você encontrará tudo o que comprou, com os botões para visualizar e baixar cada apostila.</p><table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:30px 0 18px"><tr><td align="center" bgcolor="#a64b2a" style="border-radius:999px"><a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:block;background:#a64b2a;color:#ffffff;text-decoration:none;padding:17px 26px;border-radius:999px;font-weight:700;font-size:16px;line-height:1.2">Abrir minha biblioteca completa</a></td></tr></table><p style="margin:0 0 24px;font-size:13px;color:#637083;line-height:1.55">Caso o botão não abra, copie e cole este endereço no navegador:<br><a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="color:#a64b2a;text-decoration:underline;word-break:break-all">${safeUrl}</a></p><div style="padding:18px;border-radius:16px;background:#fff8f3;border-left:4px solid #a64b2a"><strong style="color:#09274b">Guarde este e-mail.</strong><p style="margin:7px 0 0;color:#637083;font-size:13px;line-height:1.55">O botão acima leva à página segura da sua compra. Nela estão somente os materiais vinculados ao pagamento confirmado.</p></div><hr style="border:0;border-top:1px solid rgba(9,39,75,.12);margin:26px 0"><p style="font-size:12px;color:#637083">Os materiais são educativos e não substituem avaliação ou acompanhamento individualizado.</p><p style="margin-top:20px;color:#405047">Com propósito e cuidado,<br><strong>Margareth Almeida</strong><br><span style="font-size:13px;color:#7a8490">Neuropsicopedagoga · Idealizadora do CAA Neuro</span></p><p style="margin:14px 0 0;font-size:13px;color:#637083;line-height:1.6">Dúvidas? Responda este e-mail ou fale comigo:<br>WhatsApp <a href="https://api.whatsapp.com/send/?phone=5513978141244" style="color:#a64b2a">(13) 97814-1244</a> · <a href="mailto:contato@neuromargareth.com.br" style="color:#a64b2a">contato@neuromargareth.com.br</a></p></div></div></body></html>`;

  const text = `Olá, ${name || 'Cliente'}.\n\nSua compra de ${offerName || 'Apostilas Margareth Almeida'} foi aprovada em apostila-promo.neuromargareth.com.br.\n\nAbra sua biblioteca completa neste link:\n${libraryUrl}\n\nGuarde este e-mail. O link leva à página segura da sua compra, onde estão somente os materiais vinculados ao pagamento confirmado.\n\nMargareth Almeida\nWhatsApp (13) 97814-1244 · contato@neuromargareth.com.br`;

  return { subject, html, text };
}

export async function sendLibraryEmail({ apiKey, to, name, offerName, libraryUrl, idempotencyKey, preview = false }) {
  if (!apiKey) throw new Error('RESEND_API_KEY não configurada.');
  if (!to) throw new Error('E-mail de destino não informado.');

  const message = buildLibraryEmail({ name, offerName, libraryUrl, preview });
  const result = await fetch(`${EMAIL_API_URL}/emails`, {
    method:'POST',
    headers:{
      Authorization:`Bearer ${apiKey}`,
      'Content-Type':'application/json',
      'Idempotency-Key':idempotencyKey,
    },
    body:JSON.stringify({
      from:RESEND_FROM,
      reply_to:[EMAIL_REPLY_TO],
      to:[to],
      subject:message.subject,
      html:message.html,
      text:message.text,
    }),
  });

  const data = await result.json().catch(() => ({}));
  if (!result.ok) throw new Error(data?.message || 'Falha ao enviar o e-mail de entrega.');
  return data;
}

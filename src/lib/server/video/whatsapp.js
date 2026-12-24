// «Продолжить в WhatsApp» (spec 3.3): no call on the site. The lawyer phones the client in WhatsApp;
// the timer, the document and the laws stay on the site. The client's page shows the window
// «Продолжим в WhatsApp»; the lawyer's page shows the client's number.

/** What the page gets instead of a call. */
export const whatsappCall = () => ({ kind: /** @type {const} */ ('whatsapp') });

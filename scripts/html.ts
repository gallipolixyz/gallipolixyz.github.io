export function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  };
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

export function preservePublicEmail(markup: string, address: string) {
  const escapedAddress = address.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const contactMail = new RegExp(
    `<a\\b[^>]*\\shref="mailto:${escapedAddress}(?:\\?[^"]*)?"[^>]*>[\\s\\S]*?<\\/a>|(?<=>)${escapedAddress}(?=<)`,
    'gi',
  );
  // Keep the published contact inbox usable before either the app or Cloudflare's decoder runs.
  return markup.replace(contactMail, (match) => `<!--email_off-->${match}<!--/email_off-->`);
}

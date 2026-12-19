import type { QuickReply, VillaProfile } from '../types';

export function renderTemplate(
  template: string,
  villa: VillaProfile,
  guestName = 'there'
): string {
  const firstName = guestName.trim().split(/\s+/)[0] || 'there';
  const replacements: Record<string, string> = {
    '{{guest_name}}': firstName,
    '{{villa_name}}': villa.villaName,
    '{{host_name}}': villa.hostName,
    '{{host_phone}}': villa.hostPhone,
    '{{location}}': villa.location,
    '{{address}}': villa.address,
    '{{check_in}}': villa.checkIn,
    '{{check_out}}': villa.checkOut,
    '{{early_checkin_note}}': villa.earlyCheckInNote,
    '{{wifi_name}}': villa.wifiName,
    '{{wifi_password}}': villa.wifiPassword,
    '{{gate_code}}': villa.gateCode,
    '{{keybox_location}}': villa.keyboxLocation,
    '{{breakfast_hours}}': villa.breakfastHours,
    '{{breakfast_details}}': villa.breakfastDetails,
    '{{quiet_hours}}': villa.quietHours,
    '{{tuktuk_tip}}': villa.tukTukTip,
    '{{emergency_note}}': villa.emergencyNote,
  };

  let output = template;
  for (const [token, value] of Object.entries(replacements)) {
    output = output.split(token).join(value);
  }
  return output;
}

export interface ReplyMatch {
  reply: QuickReply;
  score: number;
  matchedKeywords: string[];
}

export function matchQuickReply(
  incomingText: string,
  replies: QuickReply[],
  onlyAutoEnabled = false
): ReplyMatch | null {
  const normalized = incomingText.toLowerCase().trim();
  if (!normalized) return null;

  let best: ReplyMatch | null = null;

  for (const reply of replies) {
    if (onlyAutoEnabled && !reply.autoReply) continue;
    const matchedKeywords: string[] = [];
    let score = 0;

    for (const rawKw of reply.keywords) {
      const kw = rawKw.toLowerCase().trim();
      if (!kw) continue;
      if (normalized.includes(kw)) {
        matchedKeywords.push(rawKw);
        score += kw.includes(' ') ? 3 : kw.length >= 6 ? 2.5 : 1.5;
      }
    }

    if (normalized.includes(reply.title.toLowerCase())) {
      score += 2;
    }

    if (score > 0 && (!best || score > best.score)) {
      best = { reply, score, matchedKeywords };
    }
  }

  return best;
}

export function formatWhatsAppText(text: string): string {
  // Strip WhatsApp markdown asterisks for plain previews if needed
  return text.replace(/\*/g, '');
}

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function getCategoryLabel(category: QuickReply['category']): string {
  switch (category) {
    case 'check-in':
      return 'Check-in';
    case 'wifi':
      return 'Wi-Fi';
    case 'house':
      return 'House Info';
    case 'local':
      return 'Local Tips';
    case 'checkout':
      return 'Checkout';
  }
}

export function currentClockLabel(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

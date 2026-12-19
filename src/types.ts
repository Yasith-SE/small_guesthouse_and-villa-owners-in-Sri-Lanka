export type TabId = 'inbox' | 'replies' | 'villa' | 'guide' | 'photos';

export type ReplyCategory = 'check-in' | 'wifi' | 'house' | 'local' | 'checkout';

export interface VillaProfile {
  id: string;
  villaName: string;
  hostName: string;
  hostPhone: string;
  location: string;
  latitude: number;
  longitude: number;
  address: string;
  heroImage: string;
  checkIn: string;
  checkOut: string;
  earlyCheckInNote: string;
  wifiName: string;
  wifiPassword: string;
  gateCode: string;
  keyboxLocation: string;
  breakfastHours: string;
  breakfastDetails: string;
  quietHours: string;
  tukTukTip: string;
  emergencyNote: string;
}

export interface VillaPhoto {
  id: string;
  title: string;
  caption: string;
  url: string;
  isEdited?: boolean;
  createdAt: string;
}

export interface QuickReply {
  id: string;
  title: string;
  category: ReplyCategory;
  keywords: string[];
  body: string;
  autoReply: boolean;
  photoId?: string;
  usedCount: number;
}

export interface ChatMessage {
  id: string;
  sender: 'guest' | 'host';
  text: string;
  timestamp: string;
  isAuto?: boolean;
  photoUrl?: string;
}

export interface GuestThread {
  id: string;
  guestName: string;
  guestOrigin: string;
  arrivalLabel: string;
  unread: boolean;
  messages: ChatMessage[];
}

export interface MapsPlace {
  name: string;
  url: string;
  snippets: string[];
}

export interface SearchSource {
  title: string;
  url: string;
}

export interface SavedLocalTip {
  id: string;
  title: string;
  body: string;
  kind: 'maps' | 'search';
  sourceUrl?: string;
}

import type { GuestThread, QuickReply, SavedLocalTip, VillaPhoto, VillaProfile } from '../types';

export const HERO_COURTYARD_IMG = '/src/assets/images/villa_courtyard_hero_1797673207687.jpg';
export const ENTRY_GATE_IMG = '/src/assets/images/villa_entry_gate_1797673208980.jpg';
export const BEDROOM_IMG = '/src/assets/images/villa_bedroom_interior_1797673209109.jpg';
export const BREAKFAST_IMG = '/src/assets/images/sri_lanka_breakfast_1797673209503.jpg';
export const GALLE_COAST_IMG = '/src/assets/images/galle_fort_coast_1797673211147.jpg';

export const INITIAL_PHOTOS: VillaPhoto[] = [
  {
    id: 'photo-gate',
    title: 'Front Gate & Keybox',
    caption: 'Wooden gate on Pedlar Street with brass lockbox to the right.',
    url: ENTRY_GATE_IMG,
    createdAt: 'Default',
  },
  {
    id: 'photo-courtyard',
    title: 'Courtyard Entrance',
    caption: 'Walk straight through the archway to reach the garden rooms.',
    url: HERO_COURTYARD_IMG,
    createdAt: 'Default',
  },
  {
    id: 'photo-breakfast',
    title: 'Veranda Breakfast',
    caption: 'Fresh egg hoppers, sambol, fruit, and Ceylon tea served daily.',
    url: BREAKFAST_IMG,
    createdAt: 'Default',
  },
  {
    id: 'photo-room',
    title: 'Cinnamon Room',
    caption: 'Fan and AC switches are inside the timber door on the left.',
    url: BEDROOM_IMG,
    createdAt: 'Default',
  },
  {
    id: 'photo-coast',
    title: 'Fort Ramparts Sunset',
    caption: 'A 4-minute walk from the villa for golden hour views.',
    url: GALLE_COAST_IMG,
    createdAt: 'Default',
  },
];

export const VILLA_PRESETS: VillaProfile[] = [
  {
    id: 'galle-courtyard',
    villaName: 'Cinnamon Courtyard Villa',
    hostName: 'Nuwan',
    hostPhone: '+94 77 000 0142',
    location: 'Galle Fort, Sri Lanka',
    latitude: 6.026,
    longitude: 80.217,
    address: '24B Pedlar Street, Inside Galle Fort, Galle 80000',
    heroImage: HERO_COURTYARD_IMG,
    checkIn: '2:00 PM',
    checkOut: '11:00 AM',
    earlyCheckInNote:
      'You are welcome to drop bags in the veranda from 10:00 AM while we finish cleaning. Have a king coconut on us!',
    wifiName: 'CinnamonCourtyard_5G',
    wifiPassword: 'Hoppers2026',
    gateCode: '4829#',
    keyboxLocation: 'Brass keybox on the white wall just to the right of the wooden gate.',
    breakfastHours: '7:30 AM – 10:00 AM',
    breakfastDetails:
      'Homemade egg hoppers, string hoppers, dhal curry, coconut sambol, fresh mango, and Ceylon tea. Tell us the evening before if you prefer vegan or gluten-free.',
    quietHours: '10:30 PM – 7:00 AM',
    tukTukTip:
      'Use PickMe or ask for Kasun outside the Clock Tower — fair meter rides from Galle Station to Pedlar Street are around LKR 450–600.',
    emergencyNote:
      'Message me anytime on WhatsApp or call front desk. Nearest pharmacy is inside Fort on Church Street (open until 9 PM).',
  },
  {
    id: 'ella-mist',
    villaName: 'Mist Ridge Homestay',
    hostName: 'Dilini',
    hostPhone: '+94 71 000 0891',
    location: 'Ella, Sri Lanka',
    latitude: 6.8667,
    longitude: 81.0466,
    address: '12 Passara Road, Nine Arch Trail Turnoff, Ella 90090',
    heroImage: BEDROOM_IMG,
    checkIn: '1:30 PM',
    checkOut: '10:30 AM',
    earlyCheckInNote:
      'Arriving on the morning Kandy train? Drop your backpacks anytime after 8:30 AM and freshen up with hot tea before your hike.',
    wifiName: 'MistRidge_Fiber',
    wifiPassword: 'NineArch54',
    gateCode: '1904',
    keyboxLocation: 'Wooden box mounted on the blue gatepost under the lantern.',
    breakfastHours: '7:00 AM – 9:30 AM',
    breakfastDetails:
      'Warm rotti, pol sambol, dhal, curd & kithul treacle, and hill-country tea. Packed breakfast available for sunrise hikes.',
    quietHours: '10:00 PM – 6:30 AM',
    tukTukTip:
      'From Ella Railway Station it is an 8-minute ride up Passara Road. Most tuk-tuks charge LKR 700–900.',
    emergencyNote:
      'Rain jackets and spare torches hang beside the porch door. Call me directly if you need a late station pickup.',
  },
];

export const INITIAL_REPLIES: QuickReply[] = [
  {
    id: 'reply-checkin',
    title: 'Check-in & Keybox',
    category: 'check-in',
    keywords: ['check in', 'check-in', 'checkin', 'arrive', 'arrival', 'gate', 'key', 'keybox', 'lockbox', 'door', 'code', 'late'],
    body:
      'Ayubowan {{guest_name}}! Check-in at {{villa_name}} starts at *{{check_in}}*.\n\nAddress: {{address}}\nGate code: *{{gate_code}}*\n{{keybox_location}}\n\nText us when you leave the station so we can chill a welcome drink for you.',
    autoReply: true,
    photoId: 'photo-gate',
    usedCount: 24,
  },
  {
    id: 'reply-early',
    title: 'Early Check-in & Bags',
    category: 'check-in',
    keywords: ['early', 'luggage', 'bag', 'bags', 'suitcase', 'drop', 'store', 'before 2', 'morning'],
    body:
      'Hi {{guest_name}}! {{early_checkin_note}}\n\nStandard room check-in is *{{check_in}}*, and we will message you the moment your room is ready earlier.',
    autoReply: true,
    photoId: 'photo-courtyard',
    usedCount: 15,
  },
  {
    id: 'reply-wifi',
    title: 'Wi-Fi Password',
    category: 'wifi',
    keywords: ['wifi', 'wi-fi', 'internet', 'password', 'passcode', 'network', 'signal', 'online', 'work'],
    body:
      'Here are the Wi-Fi details for {{villa_name}}:\n\nNetwork: *{{wifi_name}}*\nPassword: *{{wifi_password}}*\n\nIt reaches the courtyard and veranda well for video calls. Let me know if it ever drops!',
    autoReply: true,
    usedCount: 41,
  },
  {
    id: 'reply-breakfast',
    title: 'Breakfast Hours & Menu',
    category: 'house',
    keywords: ['breakfast', 'food', 'morning', 'hoppers', 'tea', 'coffee', 'vegan', 'gluten', 'eat in'],
    body:
      'Breakfast is served on the veranda from *{{breakfast_hours}}*.\n\n{{breakfast_details}}\n\nJust reply with your preferred time tonight so we cook everything fresh.',
    autoReply: true,
    photoId: 'photo-breakfast',
    usedCount: 19,
  },
  {
    id: 'reply-tuktuk',
    title: 'Getting Here & Tuk-tuks',
    category: 'local',
    keywords: ['tuk', 'tuktuk', 'tuk-tuk', 'taxi', 'station', 'airport', 'transfer', 'pickme', 'uber', 'directions', 'find', 'bus', 'train'],
    body:
      'Getting to {{villa_name}} is easy:\n\n{{address}}\n\n{{tuktuk_tip}} Share your live WhatsApp pin if you would like us to guide your driver.',
    autoReply: true,
    usedCount: 16,
  },
  {
    id: 'reply-dinner',
    title: 'Dinner & Hoppers Tips',
    category: 'local',
    keywords: ['dinner', 'restaurant', 'eat', 'cafe', 'lunch', 'hoppers', 'curry', 'seafood', 'local spot', 'recommend'],
    body:
      'Our favourite nearby dinner spots around {{location}}:\n\n• *Hoppers & Kottu:* Pedlar Street cafes and small family kitchens just 3–5 minutes on foot.\n• *Seafood & sunset drinks:* Head along the ramparts near the lighthouse around 5:30 PM.\n\nTell me what you feel like eating and I can send a pin or call ahead to hold a table!',
    autoReply: true,
    photoId: 'photo-coast',
    usedCount: 28,
  },
  {
    id: 'reply-rules',
    title: 'Quiet Hours & House Care',
    category: 'house',
    keywords: ['quiet', 'noise', 'rules', 'smoke', 'smoking', 'pool', 'ac', 'air con', 'laundry', 'water', 'towel'],
    body:
      'A few quick house notes for {{villa_name}}:\n\n• Quiet hours: *{{quiet_hours}}*\n• Please turn off AC when heading out for the afternoon.\n• Filtered drinking water is always refilled in the glass jug on the veranda.\n\n{{emergency_note}}',
    autoReply: false,
    usedCount: 9,
  },
  {
    id: 'reply-checkout',
    title: 'Check-out Instructions',
    category: 'checkout',
    keywords: ['check out', 'check-out', 'checkout', 'leave', 'leaving', 'departure', 'keys', 'late checkout', 'taxi out'],
    body:
      'Safe onward travels, {{guest_name}}! Check-out is at *{{check_out}}*.\n\nSimply leave the room key inside the brass keybox on the wall and pull the wooden gate shut until it clicks. Need us to call a tuk-tuk or store bags after check-out? Just reply here!',
    autoReply: true,
    usedCount: 22,
  },
];

export const INITIAL_THREADS: GuestThread[] = [
  {
    id: 'thread-maya',
    guestName: 'Maya Patel',
    guestOrigin: 'London, UK',
    arrivalLabel: 'Arriving today · 11:30 AM',
    unread: true,
    messages: [
      {
        id: 'm-1',
        sender: 'guest',
        text: 'Hi Nuwan! Our train from Colombo gets in around 11:30 AM. Can we drop our bags early before check-in?',
        timestamp: '09:14',
      },
    ],
  },
  {
    id: 'thread-lukas',
    guestName: 'Lukas Weber',
    guestOrigin: 'Munich, Germany',
    arrivalLabel: 'Room 2 · Checked in',
    unread: true,
    messages: [
      {
        id: 'l-1',
        sender: 'guest',
        text: 'Good afternoon! Could you remind me of the Wi-Fi password? I lost the little card.',
        timestamp: '10:02',
      },
    ],
  },
  {
    id: 'thread-priya',
    guestName: 'Priya Nair',
    guestOrigin: 'Bengaluru, India',
    arrivalLabel: 'Courtyard Suite · Checked in',
    unread: false,
    messages: [
      {
        id: 'p-1',
        sender: 'guest',
        text: 'Where should we go for good dinner and egg hoppers tonight near the fort?',
        timestamp: 'Yesterday',
      },
    ],
  },
  {
    id: 'thread-hiro',
    guestName: 'Hiro Tanaka',
    guestOrigin: 'Osaka, Japan',
    arrivalLabel: 'Departing tomorrow',
    unread: false,
    messages: [
      {
        id: 'h-1',
        sender: 'guest',
        text: 'Thank you for a lovely stay! What time is check-out tomorrow and where do we leave the key?',
        timestamp: 'Yesterday',
      },
    ],
  },
];

export const INITIAL_LOCAL_TIPS: SavedLocalTip[] = [
  {
    id: 'tip-ramparts',
    title: 'Galle Fort Lighthouse Walk',
    body: 'Best walked at 5:30 PM for cool sea breeze and sunset over the lighthouse. Just 4 minutes on foot from Pedlar Street.',
    kind: 'maps',
  },
  {
    id: 'tip-poya',
    title: 'Full Moon Poya Day Reminder',
    body: 'On monthly Poya days, alcohol is not served in restaurants or bars and some small shops close early. Sunset walks and cafes stay open.',
    kind: 'search',
  },
];

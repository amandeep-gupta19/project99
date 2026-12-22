/**
 * SitaraVani — Vedic Love & Relationship Astrology Engine
 * Deterministic calculations for Rashi, Nakshatra, Ashtakoota Guna Milan,
 * Ex-Back Reunion Forecast, Love Tarot, Daily Rashifal, and Astrologer Chat.
 */

const AstroEngine = (() => {
  const ZODIACS = [
    { id: 'aries', name: 'Aries', hindi: 'Mesh (मेष)', symbol: '♈', element: 'Fire', ruler: 'Mangal (Mars)', luckyColor: 'Crimson Red', start: [3, 21], end: [4, 19] },
    { id: 'taurus', name: 'Taurus', hindi: 'Vrishabh (वृषभ)', symbol: '♉', element: 'Earth', ruler: 'Shukra (Venus)', luckyColor: 'Emerald Green', start: [4, 20], end: [5, 20] },
    { id: 'gemini', name: 'Gemini', hindi: 'Mithun (मिथुन)', symbol: '♊', element: 'Air', ruler: 'Budh (Mercury)', luckyColor: 'Golden Yellow', start: [5, 21], end: [6, 20] },
    { id: 'cancer', name: 'Cancer', hindi: 'Kark (कर्क)', symbol: '♋', element: 'Water', ruler: 'Chandra (Moon)', luckyColor: 'Pearl White', start: [6, 21], end: [7, 22] },
    { id: 'leo', name: 'Leo', hindi: 'Singh (सिंह)', symbol: '♌', element: 'Fire', ruler: 'Surya (Sun)', luckyColor: 'Royal Gold', start: [7, 23], end: [8, 22] },
    { id: 'virgo', name: 'Virgo', hindi: 'Kanya (कन्या)', symbol: '♍', element: 'Earth', ruler: 'Budh (Mercury)', luckyColor: 'Sage Green', start: [8, 23], end: [9, 22] },
    { id: 'libra', name: 'Libra', hindi: 'Tula (तुला)', symbol: '♎', element: 'Air', ruler: 'Shukra (Venus)', luckyColor: 'Rose Pink', start: [9, 23], end: [10, 22] },
    { id: 'scorpio', name: 'Scorpio', hindi: 'Vrishchik (वृश्चिक)', symbol: '♏', element: 'Water', ruler: 'Mangal (Mars)', luckyColor: 'Deep Maroon', start: [10, 23], end: [11, 21] },
    { id: 'sagittarius', name: 'Sagittarius', hindi: 'Dhanu (धनु)', symbol: '♐', element: 'Fire', ruler: 'Guru (Jupiter)', luckyColor: 'Saffron', start: [11, 22], end: [12, 21] },
    { id: 'capricorn', name: 'Capricorn', hindi: 'Makar (मकर)', symbol: '♑', element: 'Earth', ruler: 'Shani (Saturn)', luckyColor: 'Midnight Blue', start: [12, 22], end: [1, 19] },
    { id: 'aquarius', name: 'Aquarius', hindi: 'Kumbh (कुंभ)', symbol: '♒', element: 'Air', ruler: 'Shani (Saturn)', luckyColor: 'Electric Violet', start: [1, 20], end: [2, 18] },
    { id: 'pisces', name: 'Pisces', hindi: 'Meen (मीन)', symbol: '♓', element: 'Water', ruler: 'Guru (Jupiter)', luckyColor: 'Seafoam Aqua', start: [2, 19], end: [3, 20] }
  ];

  const NAKSHATRAS = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
    'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
    'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
    'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
  ];

  const ASTROLOGERS = {
    raghav: {
      id: 'raghav',
      name: 'Acharya Raghav Shastri',
      title: { hi: 'Love & Breakup Reunion Specialist', en: 'Love & Breakup Reunion Specialist' },
      exp: '14+ Yrs • Vedic & Prashna Kundli',
      icon: 'sun',
      rating: '4.9',
      consultations: '48.2K',
      greeting: {
        hi: 'Namaste! Main Acharya Raghav hoon. Breakup ke baad mann bechain hai ya partner ke lautne ka intezaar hai? Apna sawaal dil kholkar poochiye — grahon ki chaal dekhkar sahi margdarshan doonga.',
        en: 'Namaste! I am Acharya Raghav. Feeling anxious after a breakup or waiting for someone special to return? Ask your question openly — I will read the planetary transits and guide you.'
      }
    },
    meera: {
      id: 'meera',
      name: 'Tarot Meera Devi',
      title: { hi: 'Ex-Back, Soulmate & Tarot Reader', en: 'Ex-Back, Soulmate & Tarot Reader' },
      exp: '9+ Yrs • Intuitive Tarot & Numerology',
      icon: 'moon',
      rating: '4.9',
      consultations: '35.7K',
      greeting: {
        hi: 'Hello! Main Tarot Meera hoon. Kya aapka ex abhi bhi aapko miss kar raha hai, ya unke dil mein kya chal raha hai? Apna sawaal likhein, main energy aur cards se read karti hoon.',
        en: 'Hello! I am Tarot Meera. Wondering if your ex still misses you or what is truly in their heart right now? Write your question and I will tune into the energies and cards.'
      }
    },
    vikram: {
      id: 'vikram',
      name: 'Pandit Vikram Joshi',
      title: { hi: 'Kundli Milan & Love Marriage Expert', en: 'Kundli Milan & Love Marriage Expert' },
      exp: '18+ Yrs • Jyotish Acharya',
      icon: 'orbit',
      rating: '4.8',
      consultations: '62.1K',
      greeting: {
        hi: 'Shubh Aashirwad! Main Pandit Vikram Joshi hoon. Love marriage yog, family approval, Manglik dosh ya shadi kab hogi — jo bhi sawaal ho, apni birth details ke saath poochiye.',
        en: 'Blessings to you! I am Pandit Vikram Joshi. Whether it is love marriage timing, family approval, Manglik yoga, or kundli matching — share your question and birth details.'
      }
    }
  };

  const TAROT_DECK = [
    {
      id: 'lovers',
      name: 'The Lovers',
      hindi: 'Premi (The Lovers)',
      numeral: 'VI',
      icon: 'heart',
      vibe: 'Soulmate Pull',
      color: '#f472b6',
      meanings: {
        past: {
          hi: 'Aap dono ke beech sachcha emotional connection aur gehra pyaar tha — ye koi casual rishta nahi tha.',
          en: 'There was a deep, genuine emotional pull between you two — this was never a casual bond.'
        },
        present: {
          hi: 'Dil abhi bhi ek dusre se juda hai. Ego ya confusion ki wajah se doori hai, par attraction khatam nahi hua.',
          en: 'Hearts are still magnetically tied. Distance exists due to ego or confusion, not lack of love.'
        },
        future: {
          hi: 'Reconciliation ka bahut strong yog hai! Ek heartfelt conversation dubara rishte ko jodegi.',
          en: 'Strong reconciliation energy ahead! A heartfelt conversation can reunite you.'
        }
      }
    },
    {
      id: 'star',
      name: 'The Star',
      hindi: 'Sitara (The Star)',
      numeral: 'XVII',
      icon: 'sparkle',
      vibe: 'Healing & Hope',
      color: '#38bdf8',
      meanings: {
        past: {
          hi: 'Aapne is rishte mein bahut ummeed aur pure feelings invest ki thi.',
          en: 'You poured pure hope, faith, and sincerity into this relationship.'
        },
        present: {
          hi: 'Universe abhi purane zakhmon ko heal kar raha hai. Unhe bhi shanti se aapki ahmiyat samajh aa rahi hai.',
          en: 'The universe is healing old wounds right now. In the silence, they are realizing your value.'
        },
        future: {
          hi: 'Achanak ek positive message ya sign milne wala hai. Ummeed mat chhodiye, waqt badal raha hai.',
          en: 'An unexpected positive message or sign is on its way. Keep faith — the tide is turning.'
        }
      }
    },
    {
      id: 'wheel',
      name: 'Wheel of Fortune',
      hindi: 'Bhagya Chakra',
      numeral: 'X',
      icon: 'compass',
      vibe: 'Destiny Turning',
      color: '#f4c15d',
      meanings: {
        past: {
          hi: 'Achanak aaye halaton aur planetary shift ki wajah se breakup ya miscommunication hua.',
          en: 'Sudden external circumstances and timing shifts triggered the breakup or miscommunication.'
        },
        present: {
          hi: 'Kismat ka pahiya ghoom raha hai! Jo cheezein ruki hui thi, ab unmein movement aane wali hai.',
          en: 'The wheel of destiny is turning! Things that felt stuck are about to move rapidly.'
        },
        future: {
          hi: 'Agle 3 se 6 hafton mein unexpected twist — unki taraf se contact ya mulaqat ka yog ban raha hai.',
          en: 'An unexpected twist in the next 3–6 weeks — contact or a surprise meeting is strongly indicated.'
        }
      }
    },
    {
      id: 'moon',
      name: 'The Moon',
      hindi: 'Chandra (The Moon)',
      numeral: 'XVIII',
      icon: 'moon',
      vibe: 'Hidden Feelings',
      color: '#a78bfa',
      meanings: {
        past: {
          hi: 'Galatfehmi (misunderstanding) aur overthinking ne rishte mein dhundh paida kar di thi.',
          en: 'Misunderstandings, unspoken fears, and overthinking created fog between you two.'
        },
        present: {
          hi: 'Wo upar se shant dikh rahe hain, par raat ko aapki yaadein aur purani chats unhe abhi bhi satati hain.',
          en: 'They act calm on the outside, but late at night your memories and old chats still haunt them.'
        },
        future: {
          hi: 'Sach saamne aayega aur saare doubts clear honge. Jaldbazi mat kijiye, clarity khud chal kar aayegi.',
          en: 'Hidden truths will surface and clear all doubts. Avoid rushing; clarity is walking toward you.'
        }
      }
    },
    {
      id: 'two_cups',
      name: 'Two of Cups',
      hindi: 'Prem Milan',
      numeral: 'II',
      icon: 'rings',
      vibe: 'Mutual Love',
      color: '#fb7185',
      meanings: {
        past: {
          hi: 'Shuruat mein aap dono best friends aur partners ki tarah bilkul ek dusre ke liye bane lagte the.',
          en: 'In the beginning, you felt like both best friends and soulmates made for each other.'
        },
        present: {
          hi: 'Mutual longing hai — dono taraf se baat karne ka mann hai, bas pehla kadam kaun uthaye ye hesitation hai.',
          en: 'Mutual longing is active — both sides want to talk, held back only by who makes the first move.'
        },
        future: {
          hi: 'Patch-up aur sweet reunion ka sabse shubh card! Rishta nayi samajh ke saath wapas jud sakta hai.',
          en: 'The luckiest card for patch-up and sweet reunion! The bond can restart with deeper understanding.'
        }
      }
    },
    {
      id: 'hermit',
      name: 'The Hermit',
      hindi: 'Atma-Chintan',
      numeral: 'IX',
      icon: 'flame',
      vibe: 'Space & Reflection',
      color: '#94a3b8',
      meanings: {
        past: {
          hi: 'Emotionally overwhelmed hone ki wajah se unhone khud ko withdraw kar liya tha.',
          en: 'Feeling emotionally overwhelmed caused them to pull back into a shell.'
        },
        present: {
          hi: 'Abhi wo self-reflection phase mein hain. Is waqt baar-baar call/text karne se doori badh sakti hai — thoda space dein.',
          en: 'They are in a deep self-reflection phase. Giving calm space now actually pulls them closer.'
        },
        future: {
          hi: 'Jab unka confusion shant hoga, wo khud realize karke zyada mature tareeke se wapas aayenge.',
          en: 'Once their inner confusion settles, they will realize what they lost and return more maturely.'
        }
      }
    },
    {
      id: 'sun',
      name: 'The Sun',
      hindi: 'Surya (The Sun)',
      numeral: 'XIX',
      icon: 'sun',
      vibe: 'Joy & Clarity',
      color: '#fbbf24',
      meanings: {
        past: {
          hi: 'Saath bitaye khushi ke pal abhi bhi unke dil mein sabse bright memory bankar zinda hain.',
          en: 'The joyful moments you shared remain the brightest memories alive in their heart.'
        },
        present: {
          hi: 'Negativity khatam ho rahi hai aur aapki personal aura bahut magnetic ho rahi hai.',
          en: 'Negativity is lifting and your personal aura is becoming deeply magnetic right now.'
        },
        future: {
          hi: 'Bahut badi khushkhabri! Warmth, honesty aur happiness aapki love life mein wapas lautne wali hai.',
          en: 'Wonderful news ahead! Warmth, honesty, and genuine happiness are returning to your love life.'
        }
      }
    },
    {
      id: 'strength',
      name: 'Strength',
      hindi: 'Shakti (Strength)',
      numeral: 'VIII',
      icon: 'shield',
      vibe: 'Patience Wins',
      color: '#f97316',
      meanings: {
        past: {
          hi: 'Ego clashes aur stubbornness ki wajah se chhoti baat badi ban gayi thi.',
          en: 'Ego clashes and stubbornness turned a small trigger into a big rift.'
        },
        present: {
          hi: 'Aapka patience aur calm confidence hi aapki sabse badi taqat hai. Softness ego ko pighla degi.',
          en: 'Your patience and calm self-worth are your biggest superpower. Gentleness will melt their ego.'
        },
        future: {
          hi: 'Unka ziddi-pan tootega aur wo apni galti maan kar baat aage badhayenge.',
          en: 'Their stubborn pride will soften, leading them to acknowledge their mistake and reach out.'
        }
      }
    },
    {
      id: 'temperance',
      name: 'Temperance',
      hindi: 'Santulan',
      numeral: 'XIV',
      icon: 'clock',
      vibe: 'Divine Timing',
      color: '#2dd4bf',
      meanings: {
        past: {
          hi: 'Rishte mein balance aur emotional timing thodi gadbad ho gayi thi.',
          en: 'Emotional balance and timing fell out of sync in the relationship.'
        },
        present: {
          hi: 'Divine timing kaam kar rahi hai. Dheere-dheere gussa shaant ho raha hai aur balance laut raha hai.',
          en: 'Divine timing is actively working. Anger is cooling down and harmony is slowly restoring.'
        },
        future: {
          hi: 'Ek peaceful compromise aur stable restart — is baar rishta pehle se zyada balanced hoga.',
          en: 'A peaceful compromise and stable restart — this time the bond will feel healthier and steadier.'
        }
      }
    },
    {
      id: 'empress',
      name: 'The Empress',
      hindi: 'Shukra Shakti',
      numeral: 'III',
      icon: 'crown',
      vibe: 'Venus Attraction',
      color: '#ec4899',
      meanings: {
        past: {
          hi: 'Aapne is rishte ko dil se nurture kiya aur bahut care dikhayi.',
          en: 'You nurtured this bond with deep affection, loyalty, and warmth.'
        },
        present: {
          hi: 'Shukra (Venus) aapke favor mein hai! Jab aap khud par aur apni khushi par focus karoge, unki attraction double hogi.',
          en: 'Venus is strongly favoring you! As you focus on your glow and self-love, their pull toward you doubles.'
        },
        future: {
          hi: 'Romance, care aur commitment — aapki love life mein abundant blessings aane wali hain.',
          en: 'Romance, deep care, and commitment — abundant love blessings are entering your life.'
        }
      }
    }
  ];

  const REMEDIES = [
    {
      icon: 'sparkle',
      tag: 'Shukra (Venus) Upay',
      title: { hi: 'Breakup ke baad Ex ko Attract karne ka Upay', en: 'Venus Remedy to Heal & Attract Your Partner' },
      desc: {
        hi: 'Har Shukrawar (Friday) ko subah snan ke baad safed ya gulabi kapde pehnein aur "Om Shum Shukraya Namah" ka 108 baar jaap karein. Kisi mandir mein mishri ya safed mithai chadhayein.',
        en: 'Every Friday morning after bathing, wear white or light pink and chant "Om Shum Shukraya Namah" 108 times. Offer white sweets or rock sugar (mishri) with pure intention.'
      },
      bestDay: 'Friday (Shukrawar)'
    },
    {
      icon: 'moon',
      tag: 'Chandra (Moon) Healing',
      title: { hi: 'Overthinking & Heartbreak Shanti Upay', en: 'Moon Remedy for Peace & Emotional Healing' },
      desc: {
        hi: 'Somwar (Monday) ko Shivling par kacha doodh aur jal arpit karein. Raat ko chandi ke glass mein paani peekar sone se mann ka dard aur bechaini kam hoti hai.',
        en: 'On Mondays, offer raw milk and pure water to Lord Shiva. Drinking water before sleep with calm breathing soothes heartbreak and restless overthinking.'
      },
      bestDay: 'Monday (Somwar)'
    },
    {
      icon: 'flame',
      tag: 'Gauri-Shankar Yog',
      title: { hi: 'Love Marriage & Family Approval Upay', en: 'Gauri-Shankar Remedy for Love Marriage' },
      desc: {
        hi: 'Har Guruwar (Thursday) ko kele ke paudhe par haldi mila jal chadhayein aur "Om Brihaspataye Namah" jaap karein. Isse parivar mein sehmati aur shadi ke yog mazboot hote hain.',
        en: 'Every Thursday, offer turmeric-infused water to a banana tree and chant "Om Brihaspataye Namah". This strengthens Jupiter for family approval and marriage yogas.'
      },
      bestDay: 'Thursday (Guruwar)'
    },
    {
      icon: 'shield',
      tag: 'Rahu-Ego Shanti',
      title: { hi: 'Third-Person & Misunderstanding Door Karne ka Upay', en: 'Remove Misunderstandings & Third-Party Interference' },
      desc: {
        hi: 'Shaniwar (Saturday) shaam ko peepal ke neeche sarso ke tel ka deepak jalayein aur mann mein kshama (forgiveness) bhaav rakhein. Rahu ka bhram aur galatfehmi door hoti hai.',
        en: 'On Saturday evenings, light a mustard oil lamp near a Peepal tree while holding forgiveness in your heart. This dissolves Rahu illusions and third-party confusion.'
      },
      bestDay: 'Saturday (Shaniwar)'
    }
  ];

  // Deterministic hash helper so same user inputs always produce consistent cosmic readings
  function hashString(str) {
    let hash = 2166136261;
    const clean = (str || '').toLowerCase().trim();
    for (let i = 0; i < clean.length; i++) {
      hash ^= clean.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return Math.abs(hash);
  }

  function getZodiacFromDOB(dobStr) {
    if (!dobStr) return ZODIACS[6]; // Default Libra
    const parts = dobStr.split('-').map(Number);
    if (parts.length < 3 || isNaN(parts[1]) || isNaN(parts[2])) return ZODIACS[6];
    const month = parts[1];
    const day = parts[2];

    for (const z of ZODIACS) {
      const [sm, sd] = z.start;
      const [em, ed] = z.end;
      if (sm <= em) {
        if ((month === sm && day >= sd) || (month === em && day <= ed)) return z;
      } else {
        // Capricorn crosses year boundary
        if ((month === sm && day >= sd) || (month === em && day <= ed)) return z;
      }
    }
    return ZODIACS[0];
  }

  function getNakshatra(dobStr, name = '') {
    const h = hashString(`${dobStr}|${name}`);
    return NAKSHATRAS[h % NAKSHATRAS.length];
  }

  function getLifePathNumber(dobStr) {
    if (!dobStr) return 6;
    const digits = dobStr.replace(/\D/g, '').split('').map(Number);
    let sum = digits.reduce((a, b) => a + b, 0);
    while (sum > 9 && sum !== 11 && sum !== 22) {
      sum = String(sum).split('').map(Number).reduce((a, b) => a + b, 0);
    }
    return sum || 6;
  }

  function formatFutureDate(daysFromNow, lang = 'hi') {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  /**
   * Breakup & Ex-Back Reunion Calculator
   */
  function calculateExBack({ yourName, yourDob, exName, exDob, breakupDate, reason, lang = 'hi' }) {
    const yourZodiac = getZodiacFromDOB(yourDob);
    const exZodiac = exDob ? getZodiacFromDOB(exDob) : ZODIACS[hashString(exName) % 12];
    const seed = hashString(`${yourName}|${yourDob}|${exName}|${exDob}|${breakupDate}|${reason}`);

    // Reason weightings
    const reasonAdjust = {
      misunderstanding: 12,
      ego: 9,
      distance: 7,
      family: 4,
      ghosted: 3,
      third_person: -5
    };

    const elementBonus = (yourZodiac.element === exZodiac.element) ? 8
      : ((yourZodiac.element === 'Fire' && exZodiac.element === 'Air') ||
         (yourZodiac.element === 'Air' && exZodiac.element === 'Fire') ||
         (yourZodiac.element === 'Water' && exZodiac.element === 'Earth') ||
         (yourZodiac.element === 'Earth' && exZodiac.element === 'Water')) ? 10 : 4;

    let probability = 58 + (seed % 26) + (reasonAdjust[reason] || 5) + Math.floor(elementBonus / 2);
    probability = Math.max(42, Math.min(96, probability));

    // Calculate predicted contact & reunion window
    const firstSignDays = 6 + (seed % 15); // 6 to 20 days
    const reunionStartDays = firstSignDays + 9 + (seed % 14);
    const reunionEndDays = reunionStartDays + 16 + (seed % 12);

    const firstSignDate = formatFutureDate(firstSignDays, lang);
    const reunionStartDate = formatFutureDate(reunionStartDays, lang);
    const reunionEndDate = formatFutureDate(reunionEndDays, lang);

    const blockingPlanets = [
      { name: 'Rahu (Shadow of Doubt)', hi: 'Rahu ka Bhram (Galatfehmi aur overthinking)', en: 'Rahu Shadow (Misunderstandings & overthinking)' },
      { name: 'Mangal (Ego & Anger)', hi: 'Mangal ki Drishti (Gussa, zidd aur ego clash)', en: 'Mars Aspect (Anger, stubbornness & ego clash)' },
      { name: 'Shani (Karmic Delay)', hi: 'Shani ka Vilamb (Patience ka imtihaan aur delay)', en: 'Saturn Delay (Karmic test of patience & timing)' },
      { name: 'Budh Vakri (Communication Block)', hi: 'Budh Vakri (Baat-cheet mein rukawat)', en: 'Mercury Retrograde Energy (Communication block)' }
    ];
    const blocker = blockingPlanets[seed % blockingPlanets.length];

    const exDisplay = exName?.trim() || (lang === 'hi' ? 'Aapka Partner' : 'Your Ex');

    const feelingsPool = {
      hi: [
        `${exDisplay} upar se normal dikhne ki koshish kar rahe hain, par ${exZodiac.hindi} energy bata rahi hai ki wo chupke se aapki profile / status check karte hain aur purani baatein yaad karke emotional ho jaate hain.`,
        `${exDisplay} ke mann mein abhi ego aur pyaar ki ladai chal rahi hai. Unhe lagta hai ki agar unhone pehle message kiya to baat bigad na jaye, lekin dil se wo aapse door nahi ho paaye hain.`,
        `Chandra aur Shukra ki sthiti dikha rahi hai ki ${exDisplay} ko ab aapki kami mehsoos hone lagi hai. Akele waqt mein wo aapko bahut miss karte hain aur baat shuru karne ka bahana dhoondh rahe hain.`
      ],
      en: [
        `${exDisplay} is trying to look unfazed on the outside, but their ${exZodiac.name} planetary vibe shows they quietly check up on you and feel nostalgic about your memories.`,
        `${exDisplay} is caught between ego and genuine affection. They hesitate to text first out of fear of rejection or awkwardness, yet emotionally they haven't moved on.`,
        `Moon and Venus transits indicate ${exDisplay} is starting to deeply feel your absence. In quiet moments they miss your voice and are looking for a natural reason to reconnect.`
      ]
    };

    const advicePool = {
      hi: [
        `Agle ${firstSignDays} din tak desperate messages ya baar-baar calls avoid karein (Soft No-Contact rule). Isse Shukra ki attraction power badhegi.`,
        `Shukrawar ko "Om Shum Shukraya Namah" 21 ya 108 baar jaap karein aur ${exDisplay} ke liye mann mein gussa nahi, positive forgiveness bhaav rakhein.`,
        `Jab ${firstSignDate} ke aas-paas unka indirect sign (story view, like, ya casual text) aaye, tab calm aur warm reply dein — purane jhagde turant mat uthayein.`
      ],
      en: [
        `Avoid chasing, begging, or double-texting for the next ${firstSignDays} days. Calm detachment amplifies your Venus magnetic pull.`,
        `On Friday, chant "Om Shum Shukraya Namah" 21 or 108 times while releasing resentment toward ${exDisplay}.`,
        `When an indirect sign appears around ${firstSignDate} (a story view, reaction, or casual text), reply warmly and calmly without reopening old arguments immediately.`
      ]
    };

    const verdict = probability >= 80
      ? (lang === 'hi' ? 'Bahut Mazboot Wapsi Yog (Strong Reunion!)' : 'Very Strong Reunion Yoga!')
      : probability >= 65
        ? (lang === 'hi' ? 'Accha Patch-Up Yog (Healing ke baad Wapsi)' : 'Promising Patch-Up Window After Healing')
        : (lang === 'hi' ? 'Karmic Test Phase (Patience & Upay Zaroori)' : 'Karmic Test Phase (Patience & Remedies Needed)');

    return {
      probability,
      verdict,
      yourZodiac,
      exZodiac,
      firstSignDate,
      reunionWindow: `${reunionStartDate} – ${reunionEndDate}`,
      blocker: lang === 'hi' ? blocker.hi : blocker.en,
      currentFeelings: feelingsPool[lang][seed % feelingsPool[lang].length],
      steps: advicePool[lang]
    };
  }

  /**
   * 36-Guna Ashtakoota Kundli Milan
   */
  function calculateKundliMilan({ name1, dob1, name2, dob2, lang = 'hi' }) {
    const z1 = getZodiacFromDOB(dob1);
    const z2 = getZodiacFromDOB(dob2);
    const n1 = getNakshatra(dob1, name1);
    const n2 = getNakshatra(dob2, name2);
    const seed = hashString(`${name1}|${dob1}|${name2}|${dob2}`);

    const kootas = [
      { name: 'Varna', max: 1, meaning: lang === 'hi' ? 'Ego & Work Harmony' : 'Ego & Work Harmony' },
      { name: 'Vashya', max: 2, meaning: lang === 'hi' ? 'Mutual Attraction' : 'Mutual Attraction' },
      { name: 'Tara', max: 3, meaning: lang === 'hi' ? 'Destiny & Luck' : 'Destiny & Luck' },
      { name: 'Yoni', max: 4, meaning: lang === 'hi' ? 'Intimacy & Chemistry' : 'Intimacy & Chemistry' },
      { name: 'Graha Maitri', max: 5, meaning: lang === 'hi' ? 'Mental Friendship' : 'Mental Friendship' },
      { name: 'Gana', max: 6, meaning: lang === 'hi' ? 'Temperament' : 'Temperament' },
      { name: 'Bhakoot', max: 7, meaning: lang === 'hi' ? 'Love & Family Bliss' : 'Love & Family Bliss' },
      { name: 'Nadi', max: 8, meaning: lang === 'hi' ? 'Health & Longevity' : 'Health & Longevity' }
    ];

    let total = 0;
    const breakdown = kootas.map((k, idx) => {
      const s = hashString(`${seed}|${idx}|${k.name}`);
      // Weighted realistically toward 55%-95% of max
      const ratio = 0.5 + ((s % 51) / 100);
      let score = Math.round(k.max * ratio * 2) / 2;
      if (k.max === 1) score = (s % 4 === 0) ? 0.5 : 1;
      if (k.max === 7) score = (s % 5 === 0) ? 3.5 : 7;
      if (k.max === 8) score = (s % 6 === 0) ? 4 : 8;
      score = Math.min(k.max, score);
      total += score;
      return { ...k, score };
    });

    total = Math.round(total * 10) / 10;
    const manglik1 = (hashString(dob1 + name1) % 5 === 0);
    const manglik2 = (hashString(dob2 + name2) % 5 === 0);

    let verdict, summary;
    if (total >= 26) {
      verdict = lang === 'hi' ? 'Uttam Milan — Soulmate & Love Marriage Yog!' : 'Excellent Match — Soulmate & Love Marriage Yoga!';
      summary = lang === 'hi'
        ? `${name1} (${z1.hindi}) aur ${name2} (${z2.hindi}) ki jodi mein Shukra aur Guru ka shubh ashirwad hai. Emotional understanding aur long-term loyalty bahut strong hai.`
        : `${name1} (${z1.name}) and ${name2} (${z2.name}) carry auspicious Venus and Jupiter harmony. Emotional depth and long-term loyalty are remarkably strong.`;
    } else if (total >= 19) {
      verdict = lang === 'hi' ? 'Shubh Milan — Strong Compatibility!' : 'Auspicious Match — Strong Compatibility!';
      summary = lang === 'hi'
        ? `Aap dono ke beech attraction aur care bahut achhi hai. Bas communication aur chhoti-chhoti ego clashes par thoda dhyaan dein, rishta bahut lamba chalega.`
        : `You share genuine care and magnetic attraction. With mindful communication and patience around small ego clashes, this bond can thrive long-term.`;
    } else {
      verdict = lang === 'hi' ? 'Madhyam Milan — Upay & Patience Se Success' : 'Moderate Match — Thrives With Patience & Remedies';
      summary = lang === 'hi'
        ? `Is rishte mein karmic lessons hain. Pyaar gehra hai par misunderstandings jaldi ho sakti hain. Guruwar aur Shukrawar ke upay se stability aayegi.`
        : `This bond holds deep karmic lessons. Feelings are intense, though misunderstandings can arise quickly. Venus and Jupiter remedies bring steady harmony.`;
    }

    return {
      total,
      max: 36,
      breakdown,
      z1, z2, n1, n2,
      manglikStatus: (manglik1 && manglik2)
        ? (lang === 'hi' ? 'Dono Manglik — Dosh Cancelled (Shubh!)' : 'Both Manglik — Dosha Cancelled (Auspicious!)')
        : (manglik1 || manglik2)
          ? (lang === 'hi' ? 'Anshik Manglik Yog (Simple Upay se Shant)' : 'Partial Manglik Yoga (Easily balanced with remedy)')
          : (lang === 'hi' ? 'Non-Manglik (No Dosh ✨)' : 'Non-Manglik (Clear ✨)'),
      verdict,
      summary,
      kundliSvg: generateNorthIndianKundliSVG(z1, z2, seed)
    };
  }

  /**
   * Authentic North Indian Diamond Kundli SVG Chart
   */
  function generateNorthIndianKundliSVG(z1, z2, seed) {
    const startSign = (ZODIACS.indexOf(z1) + 1) || 1;
    const houseNums = Array.from({ length: 12 }, (_, i) => ((startSign - 1 + i) % 12) + 1);
    const planets = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
    const housePlanets = Array.from({ length: 12 }, () => []);
    planets.forEach((p, idx) => {
      const h = (seed + idx * 7 + (idx === 5 ? 6 : 0)) % 12;
      housePlanets[h].push(p);
    });

    // Coordinates for 12 houses in a 300x300 North Indian diamond chart
    const coords = [
      { x: 150, y: 72, nx: 150, ny: 122 },   // H1 (Lagna - top center diamond)
      { x: 75, y: 34, nx: 75, ny: 60 },      // H2
      { x: 30, y: 78, nx: 58, ny: 78 },      // H3
      { x: 78, y: 150, nx: 122, ny: 150 },   // H4
      { x: 30, y: 222, nx: 58, ny: 222 },    // H5
      { x: 75, y: 266, nx: 75, ny: 242 },    // H6
      { x: 150, y: 228, nx: 150, ny: 182 },  // H7 (Love/Partner house)
      { x: 225, y: 266, nx: 225, ny: 242 },  // H8
      { x: 270, y: 222, nx: 242, ny: 222 },  // H9
      { x: 222, y: 150, nx: 178, ny: 150 },  // H10
      { x: 270, y: 78, nx: 242, ny: 78 },    // H11
      { x: 225, y: 34, nx: 225, ny: 60 }     // H12
    ];

    const labels = coords.map((c, i) => `
      <text x="${c.nx}" y="${c.ny}" text-anchor="middle" fill="#f4c15d" font-size="10" opacity="0.8">${houseNums[i]}</text>
      <text x="${c.x}" y="${c.y}" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="600">${housePlanets[i].join(' ')}</text>
    `).join('');

    return `
      <svg viewBox="0 0 300 300" class="kundli-svg" role="img" aria-label="North Indian Vedic Kundli Chart">
        <defs>
          <linearGradient id="kGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f4c15d" />
            <stop offset="100%" stop-color="#f472b6" />
          </linearGradient>
        </defs>
        <rect x="6" y="6" width="288" height="288" rx="8" fill="rgba(18, 11, 36, 0.85)" stroke="url(#kGold)" stroke-width="2" />
        <line x1="6" y1="6" x2="294" y2="294" stroke="url(#kGold)" stroke-width="1.3" opacity="0.7" />
        <line x1="294" y1="6" x2="6" y2="294" stroke="url(#kGold)" stroke-width="1.3" opacity="0.7" />
        <polygon points="150,6 294,150 150,294 6,150" fill="rgba(244, 193, 93, 0.04)" stroke="url(#kGold)" stroke-width="1.5" />
        <text x="150" y="153" text-anchor="middle" fill="#f4c15d" font-size="9" opacity="0.45">LAGNA</text>
        ${labels}
      </svg>
    `;
  }

  /**
   * Daily Rashifal Generator (changes daily based on today's date)
   */
  function getDailyRashifal(zodiacId, lang = 'hi') {
    const z = ZODIACS.find(item => item.id === zodiacId) || ZODIACS[0];
    const todayKey = new Date().toISOString().slice(0, 10);
    const seed = hashString(`${todayKey}|${z.id}`);

    const loveScore = 65 + (seed % 34);
    const luckyHour = 10 + (seed % 11);
    const luckyTime = `${luckyHour > 12 ? luckyHour - 12 : luckyHour}:${(seed % 2 === 0) ? '15' : '45'} ${luckyHour >= 12 ? 'PM' : 'AM'}`;

    const loveForecasts = {
      hi: [
        `Aaj ${z.hindi} rashi ke liye Shukra ka asar kaafi romantic hai. Kisi purane dost ya ex ka achanak khayal ya message aa sakta hai. Dil ki baat kehne ke liye shaam ka waqt shubh hai.`,
        `Chandra aapke emotional sector ko touch kar raha hai. Agar breakup ke baad stress chal raha hai, toh aaj aapko mann mein nayi clarity aur sukoon milega. Overthinking se bachein.`,
        `Aaj aapki aura bahut attractive rahegi! Crush ya partner aapki taraf notice karenge. Purane jhagde ko bhulakar soft approach rakhna aaj magic kar sakta hai.`,
        `Grahon ka sanket hai ki aaj thoda patience rakhein. Kisi ke reply ka besabri se intezaar karne ke bajay khud ki khushi par focus karein — shaam tak surprise mil sakta hai.`
      ],
      en: [
        `Venus blesses ${z.name} today with warm romantic energy. An unexpected thought, sign, or message from someone from your past may surface. Evening hours favor honest talks.`,
        `The Moon touches your emotional house today. If you've been carrying post-breakup heaviness, expect a wave of clarity and calm relief. Avoid late-night overthinking.`,
        `Your magnetic aura is glowing today! Your crush or partner is likely noticing you more than they admit. Softness and warmth can melt stubborn ice today.`,
        `Planetary alignment advises calm patience today. Instead of anxiously waiting for a text, pour love into your own routine — a pleasant surprise could arrive by evening.`
      ]
    };

    const exVibes = {
      hi: [
        'Purani photos aur chats yaad kar rahe hain 💭',
        'Ego thoda kam ho raha hai, baat karne ka mann hai 💬',
        'Aapki silence unhe notice ho rahi hai 👀',
        'Confusion mein hain par feelings abhi zinda hain 💗'
      ],
      en: [
        'Replaying old memories and chats 💭',
        'Their ego is softening; tempted to text 💬',
        'They are definitely noticing your silence 👀',
        'Confused inside, yet feelings are still alive 💗'
      ]
    };

    return {
      zodiac: z,
      loveScore,
      luckyTime,
      luckyNumber: (seed % 9) + 1,
      forecast: loveForecasts[lang][seed % loveForecasts[lang].length],
      exVibe: exVibes[lang][(seed >> 2) % exVibes[lang].length]
    };
  }

  /**
   * Authentic Vedic Naam Rashi (based on starting syllables/letters of Indian names)
   */
  function getNaamRashi(name = '') {
    const clean = (name || '').trim().toLowerCase();
    if (!clean) return ZODIACS[6];
    const p2 = clean.slice(0, 2);
    const p1 = clean.slice(0, 1);

    if (/^(ch|li|lu|le|lo|a)/.test(clean)) return ZODIACS[0]; // Mesh (Aries)
    if (/^(i|u|e|o|v|w|b)/.test(p1) && !/^(bh|bo|be)/.test(p2)) return ZODIACS[1]; // Vrishabh (Taurus)
    if (/^(k|q|g|c)/.test(p1) && !/^(kh)/.test(p2)) return ZODIACS[2]; // Mithun (Gemini)
    if (/^(h|d)/.test(p1) && !/^(dh|de|do)/.test(p2)) return ZODIACS[3]; // Kark (Cancer)
    if (/^(m|t)/.test(p1) && !/^(ta|ti|tu|te|to)/.test(p2)) return ZODIACS[4]; // Singh (Leo)
    if (/^(p|sh|th)/.test(p2) || p1 === 'p') return ZODIACS[5]; // Kanya (Virgo)
    if (/^(r|ta|ti|tu|te)/.test(clean)) return ZODIACS[6]; // Tula (Libra)
    if (/^(n|y)/.test(p1)) return ZODIACS[7]; // Vrishchik (Scorpio)
    if (/^(bh|dh|ph|f)/.test(p2)) return ZODIACS[8]; // Dhanu (Sagittarius)
    if (/^(kh|j)/.test(clean)) return ZODIACS[9]; // Makar (Capricorn)
    if (/^(g|s)/.test(p1)) return ZODIACS[10]; // Kumbh (Aquarius)
    return ZODIACS[11]; // Meen (Pisces)
  }

  const NAME_STOPWORDS = new Set([
    'haan', 'han', 'ha', 'nahi', 'nhi', 'na', 'yes', 'no', 'ok', 'okay', 'theek', 'thik', 'accha', 'achha',
    'ji', 'sir', 'mam', 'pandit', 'acharya', 'meera', 'raghav', 'vikram', 'hello', 'hi', 'hey', 'namaste',
    'mera', 'meri', 'mere', 'my', 'naam', 'name', 'hai', 'he', 'h', 'tha', 'thi', 'aur', 'and', 'ya', 'or',
    'boyfriend', 'girlfriend', 'bf', 'gf', 'ex', 'partner', 'crush', 'husband', 'wife', 'uska', 'uski', 'unka',
    'kab', 'kya', 'kyu', 'kyun', 'kaise', 'kaha', 'kahan', 'kaun', 'when', 'what', 'why', 'how', 'will',
    'breakup', 'wapas', 'vapas', 'aayega', 'aayegi', 'block', 'unblock', 'text', 'call', 'message', 'msg',
    'miss', 'yaad', 'pyar', 'pyaar', 'love', 'shadi', 'shaadi', 'marriage', 'third', 'person', 'din', 'days',
    'mahine', 'month', 'months', 'saal', 'year', 'hafte', 'week', 'weeks', 'please', 'pls', 'plz', 'thanks',
    'thank', 'you', 'batao', 'bataiye', 'btaiye', 'btao', 'karo', 'karein', 'kuch', 'nahin', 'pata', 'pta',
    'abhi', 'bahut', 'bohot', 'thoda', 'baat', 'kar', 'raha', 'rahi', 'rahe', 'hua', 'hui', 'gaya', 'gayi',
    'usne', 'unhone', 'wo', 'woh', 'vo', 'voh', 'hum', 'dono', 'life', 'mein', 'me', 'se', 'ko', 'ka', 'ki', 'ke',
    'pareshan', 'sad', 'tension', 'soch', 'bol', 'bola', 'boli', 'karta', 'karti', 'karte', 'chhod', 'gya', 'gyi',
    'karna', 'karni', 'hoga', 'hogi', 'hota', 'hoti', 'mila', 'mili', 'dost', 'friend', 'family', 'ghar',
    'gharwale', 'parents', 'usko', 'usse', 'unse', 'unhe', 'mujhe', 'mujhse', 'aap', 'aapka', 'aapki', 'sirf',
    'bas', 'phir', 'fir', 'lekin', 'par', 'magar', 'kyunki', 'isliye', 'jab', 'tab', 'tak', 'baad', 'pehle',
    'aaj', 'kal', 'raat', 'subah', 'shaam', 'whatsapp', 'insta', 'instagram', 'phone', 'number', 'status',
    'story', 'photo', 'chat', 'reply', 'sorry', 'maaf', 'gussa', 'ego', 'fight', 'jhagda', 'ladai', 'dil',
    'mann', 'man', 'future', 'time', 'date', 'birth', 'dob', 'rashi', 'kundli', 'tarot', 'upay', 'mantra',
    'help', 'bata', 'bataye', 'btaye', 'dekho', 'dekhiye', 'suno', 'suniye', 'samajh', 'main', 'mai', 'hoon',
    'hu', 'hun', 'is', 'am', 'are', 'was', 'were', 'the', 'this', 'that', 'with', 'from', 'for', 'about'
  ]);

  function cleanCandidateName(raw) {
    if (!raw) return '';
    const token = raw.trim().replace(/[^a-zA-Z]/g, '');
    if (token.length < 2 || token.length > 20) return '';
    if (NAME_STOPWORDS.has(token.toLowerCase())) return '';
    return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
  }

  /**
   * Extracts user name, boyfriend/girlfriend name, and relation from natural Hinglish/English chat
   */
  function extractEntitiesFromChat(message = '', history = [], currentProfile = {}) {
    const text = (message || '').trim();
    const lower = text.toLowerCase();
    const updates = {};

    // Track whether they mentioned boyfriend or girlfriend
    if (/\b(boyfriend|bf|ladka|husband)\b/i.test(lower)) updates.partnerRole = 'boyfriend';
    else if (/\b(girlfriend|gf|ladki|wife)\b/i.test(lower)) updates.partnerRole = 'girlfriend';

    // 1. Explicit User Name: "mera naam Priya hai" / "my name is Amandeep"
    const userNameMatch = text.match(/\b(?:mera\s+(?:naam|name)\s+(?:hai\s+)?|my\s+name\s+is\s+|i\s+am\s+)([a-zA-Z]{2,20})\b/i);
    if (userNameMatch) {
      const n = cleanCandidateName(userNameMatch[1]);
      if (n) updates.name = n;
    }

    // 2. Explicit Partner Name: "boyfriend ka naam Rahul hai" / "gf Priya hai" / "uska naam Amandeep"
    const partnerPatterns = [
      /\b(?:boyfriend|girlfriend|bf|gf|ex|partner|crush|husband|wife|uska|uski|unka|unki)\s+(?:ka\s+|ki\s+)?(?:naam|name)\s+(?:is\s+|hai\s+)?([a-zA-Z]{2,20})\b/i,
      /\b(?:boyfriend|girlfriend|bf|gf|ex|partner|crush)\s+(?:is\s+|hai\s+)?([a-zA-Z]{2,20})\s+(?:hai|h|tha|thi)\b/i,
      /\b(?:his|her|their)\s+name\s+(?:is\s+)?([a-zA-Z]{2,20})\b/i,
      /\b(?:naam|name)\s+([a-zA-Z]{2,20})\s+(?:hai|h)\b/i
    ];
    for (const rx of partnerPatterns) {
      const m = text.match(rx);
      if (m) {
        const pn = cleanCandidateName(m[1]);
        if (pn && pn.toLowerCase() !== (updates.name || currentProfile.name || '').toLowerCase()) {
          updates.partnerName = pn;
          break;
        }
      }
    }

    // 3. Contextual reply ONLY when the astrologer specifically asked for their name in the last message
    const lastAstro = [...(history || [])].reverse().find(m => m.role === 'astro');
    const astroAskedForName = Boolean(
      lastAstro &&
      !currentProfile.partnerName &&
      /(?:naam\s+bata|naam\s+likh|first\s+name|tell\s+me\s+your.*name|share\s+your.*name)/i.test(lastAstro.text || '')
    );

    if (!updates.partnerName && astroAskedForName) {
      // Strictly require spaces around 'aur'/'and', or comma/'&' so names like 'Amandeep' or 'Gaurav' NEVER split!
      const pairMatch = text.match(/\b([a-zA-Z]{2,20})(?:\s+(?:aur|and)\s+|\s*[,&]\s*)([a-zA-Z]{2,20})\b/i);
      if (pairMatch) {
        const c1 = cleanCandidateName(pairMatch[1]);
        const c2 = cleanCandidateName(pairMatch[2]);
        if (c1 && c2) {
          if (!currentProfile.name && !updates.name) updates.name = c1;
          updates.partnerName = c2;
        }
      } else {
        // Direct answer like "Amandeep" or "Rahul Sharma" or "Priya hai"
        const words = text.split(/[\s,.\-!?]+/).map(cleanCandidateName).filter(Boolean);
        if (words.length >= 1 && words.length <= 3) {
          const picked = words[0];
          if (picked.toLowerCase() !== (updates.name || currentProfile.name || '').toLowerCase()) {
            updates.partnerName = picked;
          }
        }
      }
    }

    return updates;
  }

  /**
   * Human-like Conversational Astrologer Engine (asks & uses BF/GF name naturally)
   */
  function generateAstroReply(question, profile = {}, astrologerId = 'raghav', lang = 'hi', history = []) {
    const q = (question || '').toLowerCase();
    const userName = profile.name?.trim() || '';
    const partnerName = profile.partnerName?.trim() || '';
    const partnerRole = profile.partnerRole || (/\b(girlfriend|gf|ladki)\b/i.test(q) ? 'girlfriend' : 'boyfriend');
    const roleLabelHi = partnerRole === 'girlfriend' ? 'girlfriend' : 'boyfriend';
    const roleLabelEn = partnerRole === 'girlfriend' ? 'girlfriend' : 'boyfriend';

    const userTurns = (history || []).filter(m => m.role === 'user').length;
    const astroAskedNameBefore = (history || []).some(m => m.role === 'astro' && /naam\s+bata|name\s+first|unke\s+naam/i.test(m.text || ''));

    const isLoveTopic = /(boyfriend|girlfriend|bf|gf|ex|breakup|wapas|vapas|laut|come back|patch|block|unblock|miss|yaad|text|call|reply|love|pyar|pyaar|crush|propose|shadi|shaadi|marriage|third person|cheat|dhoka|dil|partner)/i.test(q);
    const isBlockQ = /(block|unblock|no contact|seen|ignore|reply nahi|baat nahi)/i.test(q);
    const isThirdPerson = /(third person|cheat|dhoka|koi aur|dusri|dusra|loyal|sach|jhooth)/i.test(q);
    const isUpayQ = /(upay|remedy|kya karu|kya kru|solution|mantra|kaise manau|kaise wapas)/i.test(q);
    const isMarriage = /(shadi|shaadi|marriage|vivah|family|parents|kundli|manglik|gharwale)/i.test(q);
    const isMissQ = /(miss|yaad|sochta|sochti|feelings|dil mein|pyaar karta|pyar karta|love me)/i.test(q);
    const isTimingQ = /(kab|date|din|time|kitne|when|how long|wapas|vapas|aayega|aayegi|text|call)/i.test(q);
    const isJustGaveName = partnerName && new RegExp(`\\b${partnerName.toLowerCase()}\\b`, 'i').test(q);

    // STEP 1: Human-like — If user asks about BF/GF/Ex/Love & we don't know partner's name yet, ASK THEIR NAME FIRST!
    if (!partnerName && (isLoveTopic || userTurns <= 1) && !astroAskedNameBefore) {
      if (lang === 'hi') {
        if (astrologerId === 'meera') {
          return `Main aapki feeling bilkul samajh sakti hoon${userName ? ` ${userName}` : ''}... jab apna koi khaas door ho jata hai toh mann bilkul shant nahi rehta. Pehle aap mujhe apne ${roleLabelHi} ka naam batayein? Main unke naam ki energy par abhi tarot cards nikalkar dekhti hoon ki unke dil mein kya chal raha hai.`;
        }
        if (astrologerId === 'vikram') {
          return `Shubh aashirwad${userName ? ` ${userName} ji` : ' ji'}. Aap bilkul chinta na karein, har samsya ka hal grahon mein hota hai. Pehle aap apna naam aur apne ${roleLabelHi} ka naam bataiye — unke naam ke akshar aur rashi se main abhi dekhkar batata hoon ki aage kya yog ban raha hai.`;
        }
        return `Samajh sakta hoon${userName ? ` ${userName} ji` : ' ji'}, breakup aur doori ke baad mann bahut bechain rehta hai. Main abhi dekhkar sahi baat batata hoon — pehle aap mujhe apne ${roleLabelHi} ka naam bataiye?${userName ? '' : ' Aur apna naam bhi likh dijiyega.'}`;
      }

      if (astrologerId === 'meera') {
        return `I completely feel how heavy your heart must be right now${userName ? `, ${userName}` : ''}. Tell me your ${roleLabelEn}'s first name so I can tune into their energy and pull cards for you right away.`;
      }
      if (astrologerId === 'vikram') {
        return `Blessings to you${userName ? `, ${userName}` : ''}. Please share your ${roleLabelEn}'s name${userName ? '' : ' along with yours'} — I will read their Name-Rashi and planetary alignment right now.`;
      }
      return `I can understand how restless this wait feels${userName ? `, ${userName}` : ''}. Before I check the planetary timing, please tell me your ${roleLabelEn}'s name${userName ? '' : ' (and your name too)'} so I can read their chart energy accurately.`;
    }

    // Now we have partnerName (or we proceed with available info)
    const pName = partnerName || (lang === 'hi' ? `aapke ${roleLabelHi}` : `your ${roleLabelEn}`);
    const pRashi = partnerName ? getNaamRashi(partnerName) : ZODIACS[hashString(q) % 12];
    const uGreeting = userName ? `${userName} ji` : 'ji';
    const seed = hashString(`${pName}|${userName}|${astrologerId}|${new Date().toISOString().slice(0, 10)}`);
    const daysSign = 6 + (seed % 11); // 6 to 16 days
    const daysFull = daysSign + 10 + (seed % 14);
    const signDate = formatFutureDate(daysSign, lang);
    const reunionDate = formatFutureDate(daysFull, lang);
    const chance = 74 + (seed % 20);
    const firstLetter = partnerName ? partnerName.charAt(0).toUpperCase() : '';

    // STEP 2: User just gave their BF/GF's name! React warmly by reading their Name-Rashi & Energy like a real human!
    if (isJustGaveName && partnerName) {
      if (lang === 'hi') {
        if (astrologerId === 'meera') {
          return `Achha, ${partnerName} naam hai unka... maine abhi ${partnerName} ke naam par cards nikale — "The Lovers" aur "The Moon" aaye hain. Dekho${userName ? ` ${userName}` : ''}, sach bolun toh ${partnerName} abhi apne bahut tough time se guzar rahe hain aur andar se kaafi akele aur pareshan hain. Unko is waqt sach mein aapki zarurat hai. Meri maaniye toh aap ${partnerName} ko agle 2 din ke andar Instagram, Facebook ya WhatsApp par zaroor contact karein — bas pyaar aur care ke saath unka haal poochhein, purani baatein mat uthana.`;
        }
        if (astrologerId === 'vikram') {
          return `Ji, ${partnerName} naam se '${firstLetter}' akshar banta hai, jisse unki ${pRashi.hindi} rashi aur ${pRashi.ruler} ka prabhav dikh raha hai. ${userName ? `${userName} ji, ` : ''}abhi ${partnerName} ke grah thode bhari chal rahe hain — wo apne tough time mein hain aur dil hi dil mein unko aapki bahut zarurat hai. Aap intezaar mat kijiye, agle 2 din mein ${partnerName} ko Instagram, Facebook ya WhatsApp par ek pyaara sa message karke contact karein. Aapka ek soft message unka dil halka kar dega aur rishta phir se judne lagega.`;
        }
        return `Achha, ${partnerName} naam hai... dekho ${uGreeting}, '${firstLetter}' akshar se ${partnerName} ki ${pRashi.hindi} rashi banti hai. Maine abhi ${partnerName} ke naam ki energy aur grahon ki sthiti dekhi — sach kahun toh ${partnerName} abhi apne bahut tough time se guzar rahe hain aur unko is waqt aapki bahut zarurat hai. Aap ${partnerName} ko agle 2 din ke andar Instagram, Facebook ya WhatsApp par zaroor contact karein, unka haal poochhein aur apna support dikhayein — baat zaroor banegi.`;
      }

      if (astrologerId === 'meera') {
        return `Okay, ${partnerName}... I just tuned into ${partnerName}'s energy and pulled The Lovers and The Moon. Honestly${userName ? `, ${userName}` : ''}, ${partnerName} is going through a really tough time right now and truly needs your warmth. Please reach out to ${partnerName} within the next 2 days on Instagram, Facebook, or WhatsApp — just check in softly with care and leave old arguments aside.`;
      }
      if (astrologerId === 'vikram') {
        return `Looking at ${partnerName}'s Name-Rashi (${pRashi.name}, ruled by ${pRashi.ruler}), their planets are carrying heavy emotional pressure right now. ${partnerName} is going through a tough phase and genuinely needs you by their side. Please contact ${partnerName} within 2 days on Instagram, Facebook, or WhatsApp with a calm, caring message — it will open the door to healing.`;
      }
      return `Alright, ${partnerName} — from the letter '${firstLetter}', their Name-Rashi aligns with ${pRashi.name} (${pRashi.ruler}). Reading ${partnerName}'s current energy, they are going through a tough time right now and truly need your support. Reach out to ${partnerName} within the next 2 days on Instagram, Facebook, or WhatsApp with a gentle, caring check-in.`;
    }

    // STEP 3: Topic-specific natural human follow-up replies using partnerName!
    if (isBlockQ) {
      if (lang === 'hi') {
        return `Dekho ${uGreeting}, ${pName} ne block gusse ya stress mein aakar kiya hai, nafrat se nahi — kyunki wo abhi apne tough time se guzar rahe hain aur andar se kaafi pareshan hain. Is waqt unko aapki bahut zarurat hai. Jahan bhi possible ho — Instagram, Facebook ya WhatsApp par — aap agle 2 din ke andar ${pName} ko ek chhota, shant aur caring message karke contact karein ki aap unke saath hain. Bina gussa dikhaye bas pyaar se haal poochhein, unka mann zaroor pighlega.`;
      }
      return `Listen calmly — ${pName} blocked you out of stress and overwhelm, not hatred. Right now ${pName} is going through a tough time and genuinely needs your support. Wherever you can reach them — Instagram, Facebook, or WhatsApp — send a short, warm, caring check-in within the next 2 days without bringing up past fights.`;
    }

    if (isThirdPerson) {
      if (lang === 'hi') {
        return `Main aapko bilkul seedhi aur sachchi baat batata hoon ${uGreeting}. ${pName} ke aas-paas thoda bahari stress aur galat salah ka asar zaroor hai, lekin asli baat ye hai ki ${pName} abhi apne tough time se guzar rahe hain aur andar se kaafi akele hain. Unko is waqt shak ya jhagde ki nahi, aapki zarurat hai. Aap agle 2 din mein ${pName} ko Instagram, Facebook ya WhatsApp par pyaar se contact karein aur unka haal poochhein.`;
      }
      return `I will be completely honest with you. Around ${pName}, there is outside stress and confusion, yet the deeper truth is that ${pName} is going through a tough time and feels lonely inside. Instead of arguing, reach out gently to ${pName} within 2 days on Instagram, Facebook, or WhatsApp — they truly need your warmth right now.`;
    }

    if (isUpayQ) {
      if (lang === 'hi') {
        return `Bilkul ${uGreeting}, ek bahut hi saral upay aur sahi kadam bata raha hoon. Sabse pehle toh agle 2 din ke andar ${pName} ko Instagram, Facebook ya WhatsApp par pyaar se contact karein — kyunki wo abhi apne tough time mein hain aur unko aapki zarurat hai. Saath hi Shukrawar ko shant mann se 108 baar "Om Shum Shukraya Namah" ka jaap karein aur ${pName} ki khushi aur shanti ke liye prarthana karein. Bahut jaldi positive result dikhega.`;
      }
      return `Of course. First, reach out to ${pName} within the next 2 days on Instagram, Facebook, or WhatsApp with gentle care — they are going through a tough time and truly need you right now. Alongside that, chant "Om Shum Shukraya Namah" 108 times on Friday with pure love and calmness in your heart.`;
    }

    if (isMarriage) {
      if (lang === 'hi') {
        return `Dekhiye ${uGreeting}, ${pName} ke saath aapki kundli aur naam ke yog ko dekhkar lag raha hai ki Love-cum-Arranged marriage ka bahut accha chance ban raha hai (${chance}% yog). Abhi ${pName} thode tough time aur pressure se guzar rahe hain, isliye unko aapke emotional support ki zarurat hai. Aap agle 2 din mein ${pName} ko Instagram, Facebook ya WhatsApp par pyaar se contact karein aur unhe bharosa dilayein ki aap har haal mein unke saath hain.`;
      }
      return `Looking closely at the alignment with ${pName}, there is a strong ${chance}% yoga for a love-cum-arranged marriage. Right now ${pName} is going through a tough, stressful phase and really needs your reassurance. Reach out to ${pName} within 2 days on Instagram, Facebook, or WhatsApp and remind them you are there for them.`;
    }

    if (isMissQ) {
      if (lang === 'hi') {
        return `Sach bolun ${uGreeting}? Haan, ${pName} aapko bahut yaad kar rahe hain. Wo is waqt apne tough time se guzar rahe hain aur andar se kaafi tootey aur pareshan hain — unko sach mein aapki zarurat hai. Aap ego side mein rakhkar agle 2 din ke andar ${pName} ko Instagram, Facebook ya WhatsApp par zaroor contact karein aur pyaar se poochhein ki wo theek hain ya nahi.`;
      }
      return `To be completely honest, yes — ${pName} misses you deeply. They are going through a tough time right now and genuinely need you. Put hesitation aside and reach out to ${pName} within 2 days on Instagram, Facebook, or WhatsApp just to check if they are okay.`;
    }

    if (isTimingQ) {
      if (lang === 'hi') {
        return `Dekho ${uGreeting}, abhi intezaar karne ka nahi balki unka saath dene ka waqt hai. Grahon ki sthiti bata rahi hai ki ${pName} abhi apne tough time se guzar rahe hain aur unko aapki bahut zarurat hai. Aap agle 2 din ke andar ${pName} ko Instagram, Facebook ya WhatsApp par zaroor contact karein — aapka ek caring message unhe bahut himmat dega aur rishta dobara judne lagega.`;
      }
      return `Right now isn't the moment to wait in silence — planetary signs show ${pName} is going through a tough time and truly needs you. Reach out to ${pName} within the next 2 days on Instagram, Facebook, or WhatsApp with a warm, supportive message — it can gently bring you two back together.`;
    }

    // Natural conversational continuation (varies cleanly by turn number)
    const fallbacksHi = [
      `Main samajh raha hoon ${uGreeting}. Dekhiye, ${pName} is waqt apne tough time se guzar rahe hain aur unko sach mein aapki zarurat hai. Aap agle 2 din ke andar ${pName} ko Instagram, Facebook ya WhatsApp par zaroor contact karein aur bas pyaar se unka haal poochhein — purane gile-shikwe abhi side rakhein, baat zaroor sudhregi.`,
      `Dekho ${uGreeting}, ${pName} ki ${pRashi.hindi} energy bata rahi hai ki wo andar se kaafi pareshan aur tough phase mein hain. Unko is waqt aapke pyaar aur sahare ki zarurat hai — aap 2 din ke andar Instagram, Facebook ya WhatsApp par unse contact zaroor karein. Kya aap chahenge ki main bataun ki pehla message kya likhna chahiye?`
    ];
    const fallbacksEn = [
      `I hear you. Right now ${pName} is going through a tough time and genuinely needs you. Please contact ${pName} within the next 2 days on Instagram, Facebook, or WhatsApp with a simple, caring check-in — leaving past tension aside will open the door to healing.`,
      `Reading ${pName}'s ${pRashi.name} energy, they are under heavy emotional stress right now and really need your support. Reach out within 2 days on Instagram, Facebook, or WhatsApp. Would you like me to suggest what to write in your first message?`
    ];

    const list = lang === 'hi' ? fallbacksHi : fallbacksEn;
    return list[(userTurns + seed) % list.length];
  }

  return {
    ZODIACS,
    ASTROLOGERS,
    TAROT_DECK,
    REMEDIES,
    getZodiacFromDOB,
    getNaamRashi,
    getNakshatra,
    getLifePathNumber,
    extractEntitiesFromChat,
    calculateExBack,
    calculateKundliMilan,
    getDailyRashifal,
    generateAstroReply
  };
})();

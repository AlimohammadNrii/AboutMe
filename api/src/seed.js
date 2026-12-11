const NEIGHBORHOODS = [
  {
    slug: 'fereshteh',
    name: 'فرشته',
    name_en: 'Fereshteh',
    tagline: 'آرام‌ترین دامنه‌های شمال تهران',
    description:
      'فرشته، در دامنه‌های شمالی تهران، جایی است که شهر به‌آرامی از کوهستان جدا می‌شود. کوچه‌های شیب‌دار، دیوارهای سنگی و درختان قدیمی، فضایی می‌سازند که در آن فاصله از هیاهو، بخشی از معماری است.\n\nخانه‌های این محله با احترام به شیب زمین و چشمانداز البرز طراحی می‌شوند؛ حجم‌های کم‌ارتفاع، حیاط‌های درونی و پنجره‌های پانورامیک که نور صبح را به عمق فضا می‌برند.',
    atmosphere:
      'سکوت، شیب، و نورِ کم‌زاویه. در فرشته معماری با زمین گفت‌وگو می‌کند، نه بر آن غلبه.',
    cover_image: '/images/n-fereshteh.jpg',
    highlights: ['چشمانداز باز به البرز', 'کوچه‌های خلوت و پرسکون', 'دسترسی کوتاه به مرکز شهر'],
    sort_order: 1,
  },
  {
    slug: 'zafaranieh',
    name: 'زعفرانیه',
    name_en: 'Zafaranieh',
    tagline: 'ارتفاع، نور و چشم‌انداز',
    description:
      'زعفرانیه بر بلندای تهران ایستاده است؛ محله‌ای که در آن ارتفاع به تجربه‌ای روزمره تبدیل می‌شود. از تراس‌ها، شهر در پایین و کوه در افق دیده می‌شود.\n\nمعماری این محله بر شفافیت استوار است: نماهای شیشه‌ای، بالکن‌های عمیق و پلان‌های باز که نور را در تمام طول روز جابه‌جا می‌کنند.',
    atmosphere:
      'افق، بخشی از پلان است. در زعفرانیه هر پنجره یک قاب، و هر تراس یک نقطه تماشا.',
    cover_image: '/images/n-zafaranieh.jpg',
    highlights: ['ارتفاع و چشمانداز شهر', 'تراس‌های رو به کوه', 'بافت مسکونی آرام و یکدست'],
    sort_order: 2,
  },
  {
    slug: 'elahieh',
    name: 'الهیه',
    name_en: 'Elahieh',
    tagline: 'قلب آرام شمال تهران',
    description:
      'الهیه، میان درختان کهن و خیابان‌های سنگ‌فرش، ترکیبی از آرامش و نزدیکی است. محله‌ای که در آن زندگی روزمره در فاصله‌ای کوتاه از خانه شکل می‌گیرد.\n\nپروژه‌های الهیه با مصالح گرم، حیاط‌های سبز و جزئیات دقیق فلزی طراحی می‌شوند؛ معماری‌ای که در آن راحتی، نتیجهٔ دقت است.',
    atmosphere:
      'گرما در جزئیات است: سنگ، برنز، چوب و سایه‌ای که در طول روز جابه‌جا می‌شود.',
    cover_image: '/images/n-elahieh.jpg',
    highlights: ['مجاورت با مراکز فرهنگی', 'خیابان‌های درخت‌دار', 'بافت مسکونی باکیفیت'],
    sort_order: 3,
  },
]

const PROJECTS = [
  {
    slug: 'fereshteh-residence',
    title: 'اقامتگاه فرشته',
    subtitle: 'حجمی معلق بر دامنه',
    location: 'فرشته، تهران',
    neighborhood: 'fereshteh',
    area: 420,
    price: 185000000000,
    year: 2026,
    category: 'مسکونی لوکس',
    property_type: 'ویلایی',
    bedrooms: 5,
    bathrooms: 6,
    main_image: '/images/p-residence-fereshteh.jpg',
    gallery: [
      '/images/p-residence-fereshteh.jpg',
      '/images/p-facade-detail.jpg',
      '/images/p-staircase.jpg',
      '/images/hero.jpg',
    ],
    concept:
      'این پروژه از یک پرسش ساده آغاز شد: چگونه می‌توان روی شیب، بدون تسطیح آن، خانه ساخت؟ پاسخ، دو حجم بتنی است که یکی بر دیگری می‌نشیند و میان آن‌ها نور، هوا و چشمانداز جریان می‌یابد. طبقهٔ بالا به‌سمت کوه باز می‌شود و طبقهٔ پایین در دل زمین آرام می‌گیرد.',
    description:
      'اقامتگاه فرشته بر زمینی شیب‌دار در دامنه‌های شمال تهران بنا شده است. بتن نمایان، تراورتن گرم و شیشه‌های سه‌جداره، سه مصالح اصلی این خانه‌اند؛ مصالحی که در طول روز رنگ عوض می‌کنند.\n\nپلان باز طبقهٔ همکف، آشپزخانه، نشیمن و حیاط را به یک پیوستار تبدیل می‌کند. اتاق‌های خواب در طبقهٔ بالا با پنجره‌های سرتاسری، افق البرز را قاب می‌گیرند. نورپردازی مخفی، حجم‌ها را در شب از یکدیگر جدا می‌کند.',
    features: [
      'استخر سرپوشیده با نور طبیعی',
      'آسانسور اختصاصی',
      'پارکینگ چهار واحده',
      'سیستم هوشمند روشنایی و تهویه',
      'حیاط درونی با درخت زیتون',
      'اتاق مطالعه و کتابخانه',
    ],
    specs: {
      اسکلت: 'بتن مسلح',
      نما: 'تراورتن و بتن نمایان',
      شیشه: 'سه‌جداره با کنترل حرارتی',
      تأسیسات: 'هوشمند، بازیافت حرارت',
      پارکینگ: 'چهار واحد',
    },
    status: 'published',
    featured: true,
    sort_order: 1,
  },
  {
    slug: 'zafaranieh-penthouse',
    title: 'پنت‌هاوس زعفرانیه',
    subtitle: 'چشم‌اندازی بی‌مرز',
    location: 'زعفرانیه، تهران',
    neighborhood: 'zafaranieh',
    area: 310,
    price: 148000000000,
    year: 2025,
    category: 'پنت‌هاوس',
    property_type: 'آپارتمانی',
    bedrooms: 4,
    bathrooms: 4,
    main_image: '/images/p-penthouse-zafaranieh.jpg',
    gallery: [
      '/images/p-penthouse-zafaranieh.jpg',
      '/images/p-staircase.jpg',
      '/images/p-courtyard-elahieh.jpg',
    ],
    concept:
      'در این پنت‌هاوس، دیوار جای خود را به شیشه داده است. پلان حول یک هستهٔ خدماتی مرکزی سازمان یافته و فضای نشیمن در سه جهت باز می‌شود. انتخاب مصالح، آرام و کم‌تضاد است تا چشم تنها به افق برسد.',
    description:
      'پنت‌هاوس زعفرانیه در بالاترین تراز یک ساختمان مسکونی قرار دارد. نور عصر از غرب وارد می‌شود و روی سنگ تراورتن کف می‌نشیند؛ نور صبح از شرق، آشپزخانه و فضای صبحانه را روشن می‌کند.\n\nپرده‌های کتانی، چوب بلوط تیره و برنز مات، پالت داخلی را می‌سازند. تراس اصلی با کف چوبی و حفاظ شیشه‌ای بی‌قاب، فضای نشیمن را به آسمان تهران متصل می‌کند.',
    features: [
      'تراس سرتاسری رو به کوه',
      'آشپزخانهٔ باز با جزیرهٔ سنگ',
      'اتاق رختکن مستر',
      'سینمای خانگی',
      'دو پارکینگ اختصاصی',
      'انبار و اتاق خدمه',
    ],
    specs: {
      اسکلت: 'بتن مسلح',
      نما: 'شیشه و آلومینیوم تیره',
      کف: 'تراورتن و بلوط',
      تأسیسات: 'چیلر و هواساز مرکزی',
      پارکینگ: 'دو واحد',
    },
    status: 'published',
    featured: true,
    sort_order: 2,
  },
  {
    slug: 'elahieh-courtyard-house',
    title: 'خانهٔ حیاط الهیه',
    subtitle: 'درون‌گرایی مدرن',
    location: 'الهیه، تهران',
    neighborhood: 'elahieh',
    area: 365,
    price: 132000000000,
    year: 2024,
    category: 'مسکونی لوکس',
    property_type: 'ویلایی',
    bedrooms: 4,
    bathrooms: 5,
    main_image: '/images/p-courtyard-elahieh.jpg',
    gallery: [
      '/images/p-courtyard-elahieh.jpg',
      '/images/p-facade-detail.jpg',
      '/images/p-penthouse-zafaranieh.jpg',
    ],
    concept:
      'الگوی حیاط مرکزی، قدیمی‌ترین پاسخ معماری ایران به مسئلهٔ حریم است. این خانه آن الگو را با زبانی معاصر بازخوانی می‌کند: یک حیاط سنگی با آب کم‌عمق، که همهٔ فضاها به‌سمت آن باز می‌شوند و شهر در بیرون می‌ماند.',
    description:
      'خانهٔ حیاط الهیه در زمینی نسبتاً باریک شکل گرفته است. حیاط مرکزی، قلب پروژه است و از سه طرف با شیشه احاطه شده؛ نتیجه، نور عمیق و حریم کامل است.\n\nدیوارهای تراورتن، سایه‌های نرمی می‌سازند که در طول روز جابه‌جا می‌شوند. یک درخت زیتون تنها عنصر سبز حیاط است و تمام توجه را به خود می‌گیرد.',
    features: [
      'حیاط مرکزی با آب‌نما',
      'اتاق مهمان مستقل',
      'سونا و جکوزی',
      'آشپزخانهٔ جداگانه و مهمان',
      'پارکینگ سه واحده',
      'سیستم آبیاری هوشمند',
    ],
    specs: {
      اسکلت: 'بتن مسلح',
      نما: 'تراورتن روشن',
      کف: 'سنگ طبیعی',
      تأسیسات: 'گرمایش از کف',
      پارکینگ: 'سه واحد',
    },
    status: 'published',
    featured: false,
    sort_order: 3,
  },
  {
    slug: 'darreh-villa',
    title: 'ویلای دره',
    subtitle: 'خط افق، خط زمین',
    location: 'زعفرانیه، تهران',
    neighborhood: 'zafaranieh',
    area: 540,
    price: 240000000000,
    year: 2025,
    category: 'ویلایی لوکس',
    property_type: 'ویلایی',
    bedrooms: 6,
    bathrooms: 7,
    main_image: '/images/p-hillside-villa.jpg',
    gallery: [
      '/images/p-hillside-villa.jpg',
      '/images/hero.jpg',
      '/images/p-courtyard-elahieh.jpg',
    ],
    concept:
      'ویلای دره به‌جای ایستادن روی زمین، در آن فرو می‌رود. سه سکو در سه تراز، دیوارهای حائل سنگی و بام‌های افقی، حجم را به چشم‌انداز پیوند می‌دهند. از هر تراز، خطی افقی از کوه دیده می‌شود.',
    description:
      'این ویلای ۵۴۰ متری در زمینی با شیب حدود ۲۰ درصد طراحی شده است. تراز پایین به فضای تفریح، استخر و سونا اختصاص دارد؛ تراز میانی زندگی روزمره را در خود جای می‌دهد و تراز بالا، اتاق‌های خواب را با افق هم‌سطح می‌کند.\n\nمصالح، سنگ محلی و بتن با دانه‌بندی درشت است. باغ، ادامهٔ طبیعت اطراف است و نه جایگزین آن.',
    features: [
      'استخر بی‌نهایت رو به دره',
      'سه تراز مستقل',
      'اتاق سینما و شراب',
      'آسانسور خودرو',
      'باغ سنگی با گیاهان بومی',
      'اتاق کار با ورودی مستقل',
    ],
    specs: {
      اسکلت: 'بتن مسلح و دیوار حائل',
      نما: 'سنگ محلی و بتن',
      شیشه: 'دو جداره با سایه‌بان',
      تأسیسات: 'پکیج مرکزی و گرمایش کفی',
      پارکینگ: 'پنج واحد',
    },
    status: 'published',
    featured: true,
    sort_order: 4,
  },
  {
    slug: 'light-cube',
    title: 'مکعب نور',
    subtitle: 'بازسازی یک آپارتمان',
    location: 'الهیه، تهران',
    neighborhood: 'elahieh',
    area: 280,
    price: null,
    year: 2023,
    category: 'بازسازی و طراحی داخلی',
    property_type: 'آپارتمانی',
    bedrooms: 3,
    bathrooms: 3,
    main_image: '/images/p-staircase.jpg',
    gallery: ['/images/p-staircase.jpg', '/images/p-penthouse-zafaranieh.jpg', '/images/p-facade-detail.jpg'],
    concept:
      'در بازسازی، سؤال همیشه «چه چیزی را نگه داریم؟» است. ساختار بتنی حفظ شد و همهٔ دیوارهای غیرباربر برداشته شدند تا یک حجم پیوسته ساخته شود. یک شکاف عمودی نور، از بام تا کف، مرکز خانه را روشن می‌کند.',
    description:
      'مکعب نور، بازسازی کامل یک آپارتمان ۲۸۰ متری است. پلهٔ معلق با تردهای سنگ و نردهٔ برنز، تنها عنصر مجسمه‌وار فضا است.\n\nنور از یک نورگیر عمودی وارد می‌شود و در طول روز روی دیوارها حرکت می‌کند؛ همین حرکت، جای هر تزئین اضافه را گرفته است.',
    features: [
      'نورگیر عمودی سرتاسری',
      'پلهٔ معلق با نردهٔ برنز',
      'آشپزخانهٔ مینیمال',
      'سیستم صوتی مخفی',
      'کفپوش بلوط تیره',
      'روشنایی صحنه‌ای',
    ],
    specs: {
      اسکلت: 'بتنی موجود (بازسازی)',
      نما: 'بدون تغییر',
      کف: 'بلوط و سنگ',
      تأسیسات: 'بازطراحی کامل',
      پارکینگ: 'دو واحد',
    },
    status: 'published',
    featured: false,
    sort_order: 5,
  },
  {
    slug: 'mountain-residence',
    title: 'اقامتگاه کوهستان',
    subtitle: 'سکوت، در مقیاس معماری',
    location: 'فرشته، تهران',
    neighborhood: 'fereshteh',
    area: 610,
    price: null,
    year: 2026,
    category: 'مسکونی لوکس',
    property_type: 'ویلایی',
    bedrooms: 6,
    bathrooms: 7,
    main_image: '/images/hero.jpg',
    gallery: ['/images/hero.jpg', '/images/p-hillside-villa.jpg', '/images/p-staircase.jpg'],
    concept:
      'این پروژه برای زمینی در نظر گرفته شده که از سه طرف به دامنه باز است. حجم اصلی، یک مکعب شیشه‌ای است که در دل یک سکوی بتنی نشسته؛ سکو، زمین را تثبیت می‌کند و مکعب، سبکی را به آن بازمی‌گرداند.',
    description:
      'اقامتگاه کوهستان با مساحت ۶۱۰ مترمربع، بزرگ‌ترین پروژهٔ در دست اجرای استودیو است. پلان، حول یک حیاط نورگیر مرکزی سازمان یافته و همهٔ فضاهای اصلی، دو نمای کامل دارند.\n\nدر شب، نور گرم داخلی، حجم شیشه‌ای را به فانوسی در دامنه تبدیل می‌کند.',
    features: [
      'دو نمای کامل به دامنه',
      'حیاط نورگیر مرکزی',
      'استخر و اسپا',
      'اتاق مهمان با ورودی جدا',
      'پارکینگ شش واحده',
      'باغ بومی مقاوم به خشکی',
    ],
    specs: {
      اسکلت: 'بتن مسلح',
      نما: 'بتن و شیشه',
      شیشه: 'سه‌جداره Low-E',
      تأسیسات: 'هوشمند کامل',
      پارکینگ: 'شش واحد',
    },
    status: 'published',
    featured: false,
    sort_order: 6,
  },
]

export async function seedDatabase(query) {
  const hoodCount = await query('SELECT COUNT(*)::int AS c FROM neighborhoods')
  if (hoodCount.rows[0].c === 0) {
    for (const n of NEIGHBORHOODS) {
      await query(
        `INSERT INTO neighborhoods (slug, name, name_en, tagline, description, atmosphere, cover_image, highlights, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [n.slug, n.name, n.name_en, n.tagline, n.description, n.atmosphere, n.cover_image, JSON.stringify(n.highlights), n.sort_order]
      )
    }
    console.log('[db] seeded neighborhoods')
  }

  const projectCount = await query('SELECT COUNT(*)::int AS c FROM projects')
  if (projectCount.rows[0].c === 0) {
    for (const p of PROJECTS) {
      await query(
        `INSERT INTO projects
          (slug, title, subtitle, description, concept, location, neighborhood, area, price, year,
           category, property_type, bedrooms, bathrooms, main_image, gallery, features, specs,
           status, featured, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)`,
        [
          p.slug, p.title, p.subtitle, p.description, p.concept, p.location, p.neighborhood,
          p.area, p.price, p.year, p.category, p.property_type, p.bedrooms, p.bathrooms,
          p.main_image, JSON.stringify(p.gallery), JSON.stringify(p.features), JSON.stringify(p.specs),
          p.status, p.featured, p.sort_order,
        ]
      )
    }
    console.log('[db] seeded projects')
  }
}

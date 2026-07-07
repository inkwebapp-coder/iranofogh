export function OrganizationSchema() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "ایران افق | Iran Ofogh",
    "alternateName": "Iran Ofogh",
    "url": "https://iranofogh.site",
    "logo": "https://iranofogh.site/logo.svg",
    "description": "فروشگاه تخصصی ویدئو پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر",
    "foundingDate": "1388",
    "founders": [
      {
        "@type": "Person",
        "name": "تیم مدیریت ایران افق | Iran Ofogh",
      }
    ],
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "گلشهر، بلوار精明",
      "addressLocality": "کرج",
      "addressRegion": "البرز",
      "postalCode": "3146718411",
      "addressCountry": "IR",
    },
    "contactPoint": [
      {
        "@type": "ContactPoint",
        "telephone": "+98-26-91300858",
        "contactType": "sales",
        "availableLanguage": ["Persian", "English"],
        "areaServed": "IR",
      },
      {
        "@type": "ContactPoint",
        "telephone": "+98-21-91300858",
        "contactType": "customer service",
        "availableLanguage": ["Persian"],
        "areaServed": "IR",
      },
    ],
    "sameAs": [
      "https://iranofogh.site",
    ],
    "areaServed": {
      "@type": "Country",
      "name": "Iran",
    },
    "knowsAbout": [
      "ویدئو پروژکتور",
      "دوربین مداربسته",
      "سیستم‌های امنیتی",
      "برق خورشیدی",
      "پنل خورشیدی",
      "اینورتر",
      "قطعات کامپیوتر",
      "مانیتور",
      "پردازنده",
      "مادربرد",
    ],
    "makesOffer": [
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Product",
          "name": "ویدئو پروژکتور",
          "category": "الکترونیک",
        },
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Product",
          "name": "دوربین مداربسته",
          "category": "امنیت",
        },
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Product",
          "name": "سیستم برق خورشیدی",
          "category": "انرژی تجدیدپذیر",
        },
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Product",
          "name": "قطعات کامپیوتر",
          "category": "کامپیوتر",
        },
      },
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export function FaqSchema() {
  const faqs = [
    {
      id: "f1",
      question: "گارانتی محصولات ایران افق | Iran Ofogh چگونه است؟",
      answer:
        "تمامی محصولات ایران افق | Iran Ofogh دارای گارانتی اصالت و سلامت کالا هستند. پروژکتورهای اپسون و اپتوما ۲۴ ماه، دوربین‌های داهوا ۱۸ ماه، پنل‌های خورشیدی ۲۵ سال و قطعات کامپیوتر طبق گارانتی برند ارائه می‌شود.",
    },
    {
      id: "f7",
      question: "آیا نصب و راه‌اندازی انجام می‌دهید؟",
      answer:
         "بله، تیم فنی ایران افق | Iran Ofogh خدمات نصب و راه‌اندازی پروژکتور، سیستم‌های مداربسته و کیت‌های برق خورشیدی را در سراسر کشور ارائه می‌دهد. برای کیت‌های خورشیدی نصب مشاوره رایگان ارائه می‌شود.",
    },
    {
      id: "f2",
      question: "روش‌های ارسال چیست؟",
      answer:
        "ارسال با تیپاکس، پست معتبر و باربری در سراسر کشور انجام می‌شود. برای سفارش‌های بالای ۱۰ میلیون تومان در تهران ارسال رایگان است. زمان تحویل ۱ تا ۵ روز کاری بسته به منطقه.",
    },
    {
      id: "f3",
      question: "امکان پرداخت اقساطی وجود دارد؟",
      answer:
        "بله، برای سفارش‌های سازمانی و خرید عمده امکان پرداخت اقساطی از طریق خرید دولتی، چک ضمانت و تهاتر با نمایش گواهی تجاری امکان‌پذیر است. با واحد مالی تماس بگیرید.",
    },
    {
      id: "f5",
      question: "نحوه ثبت سفارش چگونه است؟",
      answer:
        "سفارش از طریق سایت (سبد خرید)، تماس تلفنی (۰۲۱-۹۱۳۰۰۸۵۸ و ۰۲۶-۹۱۳۰۰۸۵۸) یا واتساپ قابل ثبت است. پس از ثبت سفارش، کارشناسان ما برای تأیید نهایی با شما تماس می‌گیرند.",
    },
    {
      id: "f4",
      question: "بازگشت کالا امکان‌پذیر است؟",
      answer:
        "طبق قوانین حفاظت از مصرف‌کننده، اگر کالا با Gliitch یا مشکل تولید باشد، تا ۷ روز嘗試 می‌توانید کالا را تعویض یا بازپس بدهید. کالا باید در بسته‌بندی اولیه و بدون آسیب باشد.",
    },
    {
      id: "f6",
      question: "تفاوت پروژکتور اپسون و اپتوما چیست؟",
      answer:
        "پروژکتورهای اپسون برای استفاده حرفه‌ای و تجاری با دوام بالا مناسب هستند. اپتوما کیفیت تصویری مشابه با قیمت مناسب‌تر ارائه می‌دهد. مشاوران ما بر اساس نیاز شما بهترین گزینه را پیشنهاد می‌دهند.",
    },
    {
      id: "f8",
      question: "چگونه کیت برق خورشیدی انتخاب کنم؟",
      answer:
        "برای انتخاب کیت برق خورشیدی باید مصرف روزانه برق، تعداد دستگاه‌ها و پنل متناسب با منطقه جغرافیایی در نظر بگیرید. مشاوران تخصصی ما با بررسی محل نصب، پیشنهاد دقیق ارائه می‌دهند.",
    },
  ]

  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    name: "سوالات متداول ایران افق | Iran Ofogh",
    description: "پاسخ پرتکرارترین پرسش‌های مشتریان درباره گارانتی، نصب، ارسال، پرداخت و محصولات",
    url: "https://iranofogh.site/#faq",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export function BreadcrumbListSchema({
  items,
}: {
  items: { name: string; href?: string }[]
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.href ? { item: `https://iranofogh.site${item.href}` } : {}),
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export function AboutPageSchema() {
  const data = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "درباره ایران افق | Iran Ofogh",
    description:
      "معرفی فروشگاه تخصصی ایران افق | Iran Ofogh — ارائه‌دهنده ویدئو پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر با بیش از ۱۵ سال تجربه.",
    url: "https://iranofogh.site#about",
    isPartOf: {
      "@type": "WebSite",
      name: "ایران افق | Iran Ofogh",
      url: "https://iranofogh.site",
    },
    about: {
      "@type": "Organization",
        name: "ایران افق | Iran Ofogh",
      foundingDate: "1388",
      areaServed: "Iran",
      knowsAbout: [
        "ویدئو پروژکتور",
        "دوربین مداربسته",
        "برق خورشیدی",
        "قطعات کامپیوتر",
      ],
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export function ProductSchema({ product }: { product: any }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDesc,
    image: product.image
      ? `https://iranofogh.site${product.image}`
      : undefined,
    sku: product.id,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    category: product.category,
    offers: {
      "@type": "Offer",
      url: `https://iranofogh.site/products/${product.slug}`,
      priceCurrency: "IRR",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
      name: "ایران افق | Iran Ofogh",
      },
    },
    aggregateRating: product.rating
      ? {
          "@type": "AggregateRating",
          ratingValue: product.rating,
          reviewCount: product.reviewCount ?? 0,
          bestRating: 5,
          worstRating: 1,
        }
      : undefined,
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

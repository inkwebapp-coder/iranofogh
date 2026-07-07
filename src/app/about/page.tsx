import { Metadata } from "next"
import { companyInfo } from "@/data/site-data"

export const metadata: Metadata = {
  title: "درباره ما | ایران افق | Iran Ofogh",
  description: "درباره فروشگاه ایران افق | Iran Ofogh - تخصص در ویدئو پروژکتور، دوربین مداربسته و قطعات کامپیوتر",
}

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">درباره ایران افق | Iran Ofogh</h1>
      
      <div className="prose prose-lg max-w-none dark:prose-invert">
        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">ماموریت ما</h2>
          <p>
            ایران افق با هدف ارائه تجهیزات فناوری با کیفیت و قیمت مناسب، از جمله ویدئو پروژکتور، 
            دوربین مداربسته و قطعات کامپیوتر، به عهده دارایی شرکت‌های ایرانیان است.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">چرا ایران افق | Iran Ofogh؟</h2>
          <ul className="list-disc pr-6 space-y-2">
            <li>گارانتی رسمی ۱۸ ماهه تمامی محصولات</li>
            <li>قیمت‌گذاری منصفانه و مقایسه‌ای با رقبا</li>
            <li>تحویل سریع در تمام ایران</li>
            <li>پشتیبانی فنی حرفه‌ای پس از فروش</li>
            <li>مشاوره رایگان قبل از خرید</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-3">تماس با ما</h2>
          <div className="not-prose">
            <p><strong>آدرس:</strong> {companyInfo.address}</p>
            <p><strong>تلفن:</strong> {companyInfo.phone}</p>
            <p><strong>ایمیل:</strong> {companyInfo.email}</p>
            <p><strong>ساعت کاری:</strong> {companyInfo.workingHours}</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">شبکه‌های اجتماعی</h2>
          <p>
            ما را در شبکه‌های اجتماعی دنبال کنید تا از جدیدترین محصولات و تخفیف‌ها مطلع شوید.
          </p>
        </section>
      </div>
    </div>
  )
}
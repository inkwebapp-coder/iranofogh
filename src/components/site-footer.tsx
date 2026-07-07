"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Store, Sparkles } from "lucide-react"
import { cn, toPersianDigits } from "@/lib/utils"
import { companyInfo, categories } from "@/data/site-data"
import Link from "next/link"
import { Icon } from "@/components/icon"

const contactRows = [
    ...companyInfo.phones.map((phone, idx) => ({
    icon: "Phone",
    label: idx === 0 ? "تلفن ثابت" : "تلفن دوم",
    value: phone,
    dir: "ltr" as const,
    href: `tel:${phone.replace(/[^\d]/g, "")}`,
  })),
  { icon: "Phone", label: "موبایل", value: companyInfo.mobile, dir: "ltr" as const, href: `tel:${companyInfo.mobile}` },
  { icon: "Phone", label: "موبایل دوم", value: companyInfo.mobile2 || "", dir: "ltr" as const, href: `tel:${(companyInfo.mobile2 || "").replace(/[^\d]/g, "")}` },
  { icon: "Mail", label: "ایمیل", value: companyInfo.email, dir: "ltr" as const, href: `mailto:${companyInfo.email}` },
  { icon: "MapPin", label: "آدرس", value: companyInfo.address, dir: "rtl" as const },
  { icon: "Clock", label: "ساعات کاری", value: companyInfo.workingHours, dir: "rtl" as const },
]

export function SiteFooter() {
  const year = toPersianDigits(String(new Date().getFullYear() - 621))

  return (
     <footer id="footer" className="mt-auto w-full bg-slate-900 text-slate-300">
       <div className="h-1 w-full bg-gradient-to-l from-violet-600 via-purple-500 to-violet-700" />
       <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col gap-3"
          >
            <h3 className="text-sm font-bold text-white">تماس با ما</h3>
             <ul className="flex flex-col gap-2">
                {contactRows.map((row, i) => (
                 <li key={`${row.label}-${i}`} className="flex items-start gap-2 text-xs">
                   <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-violet-500/15 text-violet-400">
                     <Icon name={row.icon} size={12} />
                   </span>
                   <span className="flex flex-col">
                     <span className="text-[10px] text-slate-500">{row.label}</span>
  {(row as any).href ? (
                         <a href={(row as any).href} dir={row.dir} title={row.label} className="font-medium text-slate-200 transition-colors hover:text-violet-400">
                          {toPersianDigits(row.value)}
                        </a>
                      ) : (
                       <span dir={row.dir} className="font-medium leading-5 text-slate-200">
                         {toPersianDigits(row.value)}
                       </span>
                     )}
                   </span>
                 </li>
               ))}
             </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-4"
          >
             <div className="flex items-center gap-2">
               <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg">
                 <Store size={18} />
               </div>
               <div className="flex flex-col">
                 <span className="text-base font-extrabold text-white">{companyInfo.name}</span>
                 <span className="text-[10px] text-slate-400">{companyInfo.nameEn} — {companyInfo.slogan}</span>
               </div>
             </div>
             <p className="text-xs leading-5 text-slate-400 line-clamp-3">{companyInfo.description}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col gap-3"
          >
            <h3 className="text-sm font-bold text-white">دسترسی سریع</h3>
             <ul className="flex flex-col gap-1.5">
               {categories.map((cat) => (
                 <li key={cat.id}>
                    <Link
                      href={`/products?category=${cat.id}`}
                      title={`محصولات دسته ${cat.name}`}
                      className="flex items-center gap-2 text-xs text-slate-400 transition-colors hover:text-violet-400"
                    >
                     <span className="size-1.5 rounded-full bg-violet-500/60" />
                     {cat.name}
                   </Link>
                 </li>
               ))}
             </ul>
          </motion.div>
        </div>

          <div className="border-t border-white/10 pt-3 mt-4">
            <div className="flex flex-col items-center justify-center text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <Sparkles size={10} className="text-amber-400" />
                © {year} {companyInfo.name}
              </span>
            </div>
          </div>
       </div>
    </footer>
  )
}

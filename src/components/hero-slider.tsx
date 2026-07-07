"use client"

import * as React from "react"
import Image from "next/image"
import { AnimatePresence, motion } from "framer-motion"
import { Icon } from "@/components/icon"
import { FxBtnGradientSlide } from "@/components/fx/fx-btn-gradient-slide"
import { useUIStore } from "@/store/ui-store"
import type { CategoryId } from "@/lib/types"

interface HeroSlide {
  title: string
  category: CategoryId
  image: string
}

const slides: HeroSlide[] = [
  {
    title: "ویدئو پروژکتور حرفه‌ای | ایران افق",
    category: "projector",
    image: "/images/hero-projector.png",
  },
  {
    title: "امنیت و دوربین هوشمند | ایران افق",
    category: "security",
    image: "/images/hero-camera.png",
  },
  {
    title: "برق خورشیدی و انرژی سبز | ایران افق",
    category: "solar",
    image: "/images/hero-solar.png",
  },
  {
    title: "قطعات کامپیوتر گیمینگ | ایران افق",
    category: "pc",
    image: "/images/hero-pc.png",
  },
]

function HeroSlideBg({
  slide,
  priority,
}: {
  slide: HeroSlide
  priority: boolean
}) {
  const [imgOk, setImgOk] = React.useState(true)

  return (
    <motion.div className="absolute inset-0">
      {imgOk && (
        <Image
          src={slide.image}
          alt={slide.title}
          fill
          priority={priority}
          className="object-cover"
          onError={() => setImgOk(false)}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 80vw"
        />
      )}
    </motion.div>
  )
}

export function HeroSlider() {
  const [current, setCurrent] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const setActiveCategory = useUIStore((s) => s.setActiveCategory)

  // auto-advance every 6s, pause on hover
  React.useEffect(() => {
    if (paused) return
    const id = setInterval(() => {
      setCurrent((c) => (c + 1) % slides.length)
    }, 6000)
    return () => clearInterval(id)
  }, [paused])

  const handleShop = (category: CategoryId) => {
    setActiveCategory(category)
    document
      .getElementById("products")
      ?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const slide = slides[current]

  return (
    <section
      className="relative w-full origin-top"
      aria-roledescription="carousel"
      aria-label="اسلایدر اصلی ایران افق | Iran Ofogh"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
     >
       <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">
          <div className="relative mx-auto h-[35vh] min-h-[220px] w-full overflow-hidden rounded-3xl sm:h-[38vh] md:h-[42vh]">
         <AnimatePresence initial={false}>
          <motion.div
            key={current}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
          >
            <HeroSlideBg slide={slide} priority={current === 0} />

            {/* RTL: content on the right */}
            <div className="relative z-10 flex h-full items-center">
              <div className="ml-auto w-full max-w-2xl px-5 py-9 sm:px-9 md:px-13">
                 {/* headline */}
                  <motion.h1
                    initial={{ y: 24, opacity: 0, scale: 0.96 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
                     className="text-balance leading-tight sm:text-4xl md:text-5xl"
                  >
                    <span className="fx-text-neon"><span>{slide.title}</span></span>
                 </motion.h1>

                {/* White sweeping lines below title */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.7, duration: 0.8, ease: "easeOut" }}
                  className="mt-3 flex gap-2 origin-right"
                >
                  <div className="relative h-0.5 w-40 overflow-hidden rounded-full bg-white/60">
                    <motion.div
                      className="absolute inset-0 rounded-full bg-gradient-to-l from-white via-white/40 to-transparent"
                      animate={{ x: ["-100%", "100%"] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: "linear", repeatDelay: 1 }}
                    />
                  </div>
                  <div className="relative h-0.5 w-32 overflow-hidden rounded-full bg-white/30">
                    <motion.div
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-white via-white/40 to-transparent"
                      animate={{ x: ["100%", "-100%"] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "linear", repeatDelay: 0.5 }}
                    />
                  </div>
                </motion.div>

                {/* buttons */}
                <motion.div
                  initial={{ x: 30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.55, duration: 0.5 }}
                  className="mt-7 flex flex-wrap gap-3"
                >
                    <FxBtnGradientSlide
                      onClick={() => handleShop(slide.category)}
                    >
                      <span className="flex items-center gap-2">
                        <Icon name="ShoppingBag" size={18} />
                        مشاهده محصولات
                      </span>
                    </FxBtnGradientSlide>
                </motion.div>
              </div>
            </div>
            </motion.div>
          </AnimatePresence>
       </div>
       </div>
     </section>
  )
}

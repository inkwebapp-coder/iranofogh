"use client"

import { companyInfo } from "@/data/site-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Icon } from "@/components/icon"
import { useState } from "react"
import { toast } from "sonner"

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      message: formData.get("message") as string,
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (response.ok) {
        toast.success(result.message || "پیام شما با موفقیت ارسال شد")
        e.currentTarget.reset()
      } else {
        toast.error(result.error || "خطا در ارسال پیام")
      }
    } catch (error) {
      toast.error("خطا در ارتباط با سرور")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">تماس با ما</h1>
      
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold mb-4">اطلاعات تماس</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Icon name="MapPin" size={20} className="text-primary" />
              <span>{companyInfo.address}</span>
            </div>
            <div className="flex items-center gap-3">
              <Icon name="Phone" size={20} className="text-primary" />
              <span>{companyInfo.phone}</span>
            </div>
            <div className="flex items-center gap-3">
              <Icon name="Mail" size={20} className="text-primary" />
              <span>{companyInfo.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Icon name="Clock" size={20} className="text-primary" />
              <span>{companyInfo.workingHours}</span>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">فرم تماس</h2>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <Label htmlFor="name">نام و نام خانوادگی</Label>
              <Input id="name" name="name" placeholder="نام خود را وارد کنید" required />
            </div>
            <div>
              <Label htmlFor="email">ایمیل</Label>
              <Input id="email" name="email" type="email" placeholder="example@email.com" required />
            </div>
            <div>
              <Label htmlFor="phone">شماره تماس</Label>
              <Input id="phone" name="phone" placeholder="۰۹۱۲۳۴۵۶۷۸۹" />
            </div>
            <div>
              <Label htmlFor="message">پیام</Label>
              <Textarea id="message" name="message" placeholder="پیام خود را وارد کنید..." rows={4} required />
            </div>
            <Button type="submit" className="w-full fx-btn-perspective" disabled={isSubmitting}>
              {isSubmitting ? "در حال ارسال..." : "ارسال پیام"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
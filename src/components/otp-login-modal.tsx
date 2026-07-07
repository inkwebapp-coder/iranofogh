"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Phone,
  Mail,
  ShieldCheck,
  User,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useUIStore } from "@/store/ui-store"
import { useUserStore } from "@/store/user-store"
import { toPersianDigits } from "@/lib/utils"

export function OtpLoginModal() {
  const router = useRouter()
  const otpLoginOpen = useUIStore((s) => s.otpLoginOpen)
  const setOtpLoginOpen = useUIStore((s) => s.setOtpLoginOpen)
  const { sendOtp, verifyOtp } = useUserStore.getState()

  const [loginType, setLoginType] = useState<"phone" | "email">("phone")
  const [identifier, setIdentifier] = useState("")
  const [code, setCode] = useState("")
  const [step, setStep] = useState<"phone" | "code">("phone")
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [otpRequested, setOtpRequested] = useState(false)
  const [otpCooldown, setOtpCooldown] = useState(0)
  const [authMode, setAuthMode] = useState<"otp" | "password">("otp")
  const [passwordIdentifier, setPasswordIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [showPass, setShowPass] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [authError, setAuthError] = useState("")

  useEffect(() => {
    if (otpCooldown <= 0) return
    const timer = setInterval(() => {
      setOtpCooldown((c) => c - 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [otpCooldown])

  function handleClose() {
    setIdentifier("")
    setCode("")
    setStep("phone")
    setSending(false)
    setVerifying(false)
    setOtpLoginOpen(false)
    setAuthMode("otp")
    setPasswordIdentifier("")
    setPassword("")
    setShowPass(false)
    setSubmitting(false)
    setAuthError("")
  }

  function isValidInput() {
    if (loginType === "phone") {
      return identifier.replace(/[^\d+]/g, "").length >= 10
    }
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.trim())
  }

  function getIdentifierForApi() {
    if (loginType === "phone") return identifier.replace(/[^\d+]/g, "")
    return identifier.trim()
  }

  async function handleSendOtp() {
    setSending(true)
    try {
      const result = await sendOtp(getIdentifierForApi(), loginType)
      if (result.success) {
        toast.success(result.message || "کد تایید ارسال شد")
        setOtpRequested(true)
        setOtpCooldown(120)
        setStep("code")
      } else {
        toast.error(result.message || "خطا در ارسال کد")
      }
    } catch {
      toast.error("خطا در ارسال کد")
    } finally {
      setSending(false)
    }
  }

  async function handleVerify() {
    if (code.length < 4) {
      toast.error("کد تایید را وارد کنید")
      return
    }
    setVerifying(true)
    try {
      const ok = await verifyOtp(getIdentifierForApi(), code, loginType)
      if (ok) {
        toast.success("ورود موفقیت‌آمیز بود")
        router.push("/user")
        handleClose()
      } else {
        toast.error("کد تایید اشتباه است")
      }
    } catch {
      toast.error("خطا در تایید")
    } finally {
      setVerifying(false)
    }
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault()
    setAuthError("")
    if (!passwordIdentifier.trim() || !password) {
      toast.error("لطفاً همه فیلدها را پر کنید.")
      return
    }
    setSubmitting(true)
    try {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(passwordIdentifier.trim())
      const email = isEmail ? passwordIdentifier.trim() : `${passwordIdentifier.replace(/[^\d+]/g, "")}@iranofogh.user`
      const result = await useUserStore.getState().loginWithPassword(email, password)
      if (result.success) {
        toast.success("ورود موفقیت‌آمیز بود")
        router.push("/user")
        handleClose()
      } else {
        const msg = result.message || "خطا در ورود"
        setAuthError(msg)
        toast.error(msg)
      }
    } catch {
      const msg = "خطا در ارتباط با سرور"
      setAuthError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  async function handlePasswordRegister(e: React.FormEvent) {
    e.preventDefault()
    setAuthError("")
    if (!passwordIdentifier.trim() || !password) {
      toast.error("لطفاً همه فیلدها را پر کنید.")
      return
    }
    if (password.length < 6) {
      toast.error("رمز عبور باید حداقل ۶ کاراکتر باشد.")
      return
    }
    setSubmitting(true)
    try {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(passwordIdentifier.trim())
      const email = isEmail ? passwordIdentifier.trim() : `${passwordIdentifier.replace(/[^\d+]/g, "")}@iranofogh.user`
      const result = await useUserStore.getState().registerWithPassword(email, password, "")
      if (result.success) {
        toast.success(result.message || "ثبت‌نام موفقیت‌آمیز بود")
        router.push("/user")
        handleClose()
      } else {
        const msg = result.message || "خطا در ثبت‌نام"
        setAuthError(msg)
        toast.error(msg)
      }
    } catch {
      const msg = "خطا در ارتباط با سرور"
      setAuthError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={otpLoginOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent
        showCloseButton
        className="top-[8%] max-w-md gap-0 translate-y-0 overflow-hidden p-0 sm:max-w-md shadow-xl"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>ورود / ثبت‌نام</DialogTitle>
          <DialogDescription>
            کد تایید برای شما ارسال می‌شود
          </DialogDescription>
        </DialogHeader>

        <div className="relative overflow-hidden bg-gradient-to-br from-violet-600 via-purple-700 to-indigo-800 px-6 py-6 text-white">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="relative z-10 text-center"
          >
            <div className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
              {authMode === "otp" ? <ShieldCheck className="size-6" /> : <Lock className="size-6" />}
            </div>
            <h2 className="text-lg font-extrabold">
              {authMode === "otp" ? "ورود / ثبت‌نام با کد تایید" : "ورود / ثبت‌نام با رمز عبور"}
            </h2>
            <p className="mt-1 text-xs text-white/80">
              {authMode === "otp"
                ? "کد تایید به ایمیل یا شماره شما ارسال می‌شود"
                : "با ایمیل یا شماره تماس خود وارد شوید"}
            </p>
          </motion.div>
          <div className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -left-8 -bottom-10 size-28 rounded-full bg-amber-300/20 blur-2xl" />
        </div>

        <Tabs
          value={authMode}
          onValueChange={(v) => setAuthMode(v as "otp" | "password")}
          className="p-5"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="otp">کد تایید</TabsTrigger>
            <TabsTrigger value="password">رمز عبور</TabsTrigger>
          </TabsList>

          <TabsContent value="otp" className="mt-4">
          <AnimatePresence mode="wait">
            {step === "phone" ? (
              <motion.div
                key="phone-step"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="p-5"
              >
                <div className="space-y-4">
                  {/* Toggle phone/email */}
                  <div className="flex rounded-lg border bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => { setLoginType("phone"); setIdentifier("") }}
                    className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-all ${
                      loginType === "phone"
                        ? "bg-white text-violet-700 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    <Phone className="inline size-3.5 ml-1" />
                    شماره تماس
                  </button>
                  <button
                    type="button"
                    onClick={() => { setLoginType("email"); setIdentifier("") }}
                    className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-all ${
                      loginType === "email"
                        ? "bg-white text-violet-700 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    <Mail className="inline size-3.5 ml-1" />
                    ایمیل
                  </button>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="otp-id" className="text-xs font-medium text-slate-600">
                    {loginType === "phone" ? "شماره تماس" : "ایمیل"}
                  </Label>
                  <div className="relative">
                    {loginType === "phone" ? (
                      <Phone className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    ) : (
                      <Mail className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    )}
                    <Input
                      id="otp-id"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={loginType === "phone" ? "۰۹۱۲۳۴۵۶۷۸۹" : "example@domain.com"}
                      className="h-11 pr-9 text-sm"
                      dir={loginType === "phone" ? "ltr" : "ltr"}
                      autoComplete={loginType === "phone" ? "tel" : "email"}
                      maxLength={loginType === "phone" ? 13 : undefined}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSendOtp()
                      }}
                    />
                  </div>
                </div>

                <Button
                  onClick={handleSendOtp}
                  disabled={sending || !isValidInput()}
                  className="w-full h-11 gap-2 bg-violet-600 text-white hover:bg-violet-700"
                >
                  {sending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="size-4" />
                  )}
                  {sending ? "در حال ارسال..." : "ارسال کد تایید"}
                </Button>

                <p className="text-center text-[10px] text-slate-400">
                  با ورود شما موافقت‌نامه قوانین استفاده از سایت هستید
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="code-step"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-5"
            >
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => { setStep("phone"); setCode("") }}
                  className="flex items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-primary"
                >
                  <ArrowLeft size={14} />
                  {loginType === "phone" ? "تغییر شماره تماس" : "تغییر ایمیل"}
                </button>

                <div className="space-y-2">
                  <Label htmlFor="otp-code" className="text-xs font-medium text-slate-600">
                    کد تایید
                  </Label>
                  <div className="relative">
                    <ShieldCheck className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="otp-code"
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 5))}
                      placeholder="____"
                      className="h-11 pr-9 text-center text-lg tracking-[0.5em] font-mono"
                      dir="ltr"
                      maxLength={5}
                      autoComplete="one-time-code"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleVerify()
                      }}
                    />
                  </div>
                  {otpCooldown > 0 && (
                    <p className="text-center text-[10px] text-slate-400">
                      ارسال مجدد در {toPersianDigits(otpCooldown)} ثانیه
                    </p>
                  )}
                </div>

                <Button
                  onClick={handleVerify}
                  disabled={verifying || code.length < 4}
                  className="w-full h-11 gap-2 bg-violet-600 text-white hover:bg-violet-700"
                >
                  {verifying ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="size-4" />
                  )}
                  {verifying ? "در حال تایید..." : "تایید و ورود"}
                </Button>
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </TabsContent>

          <TabsContent value="password" className="mt-4">
            <form onSubmit={handlePasswordLogin} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="pass-id" className="text-xs font-medium text-slate-600">
                  ایمیل یا شماره تماس
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="pass-id"
                    value={passwordIdentifier}
                    onChange={(e) => setPasswordIdentifier(e.target.value)}
                    placeholder="example@domain.com یا ۰۹۱۲۳۴۵۶۷۸۹"
                    className="h-11 pr-9 text-sm"
                    dir="ltr"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pass-password" className="text-xs font-medium text-slate-600">
                  رمز عبور
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="pass-password"
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-11 pr-9 pl-9 text-sm"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    aria-label={showPass ? "پنهان کردن رمز" : "نمایش رمز"}
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600"
                  >
                    {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <p className="text-xs text-red-600">{authError}</p>
              )}

              <Button
                type="submit"
                disabled={submitting}
                className="w-full h-11 gap-2 bg-violet-600 text-white hover:bg-violet-700"
              >
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Lock className="size-4" />
                )}
                {submitting ? "در حال ورود..." : "ورود"}
              </Button>

              <div className="relative flex items-center justify-center py-1">
                <span className="absolute inset-x-0 top-1/2 h-px bg-slate-200" />
                <span className="relative z-10 bg-white px-3 text-[10px] text-slate-400">
                  یا
                </span>
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={handlePasswordRegister}
                className="w-full h-11 gap-2"
              >
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <User className="size-4" />
                )}
                {submitting ? "در حال ثبت‌نام..." : "ثبت‌نام با رمز عبور"}
              </Button>

              <p className="text-center text-[10px] text-slate-400">
                با ورود شما موافقت‌نامه قوانین استفاده از سایت هستید
              </p>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Save, Loader2, FileText, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import {
  CONTENT_KEYS,
  type SiteContentMap,
} from "@/lib/admin-types"

export function AdminContent() {
  const [content, setContent] = useState<SiteContentMap>({})
  const [original, setOriginal] = useState<SiteContentMap>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savingKey, setSavingKey] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const res = await fetch("/api/admin/content")
        const data = await res.json()
        const map = data.content ?? {}
        setContent(map)
        setOriginal(map)
      } catch {
        toast.error("خطا در دریافت محتوا")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  function setValue(key: string, value: string) {
    setContent((prev) => ({ ...prev, [key]: value }))
  }

  function resetAll() {
    setContent(original)
    toast.info("تغییرات بازگردانی شد")
  }

  const dirtyKeys = CONTENT_KEYS.filter(
    (k) => content[k.key] !== original[k.key],
  )
  const isDirty = dirtyKeys.length > 0

  async function saveAll() {
    setSaving(true)
    try {
      const updates: Record<string, string> = {}
      for (const k of dirtyKeys) {
        updates[k.key] = content[k.key] ?? ""
      }
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در ذخیره محتوا")
      }
      setOriginal({ ...content })
      toast.success("محتوای سایت به‌روزرسانی شد")
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در ذخیره محتوا")
    } finally {
      setSaving(false)
    }
  }

  async function saveOne(key: string) {
    setSavingKey(key)
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: content[key] ?? "" }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error ?? "خطا در ذخیره")
      }
      setOriginal((prev) => ({ ...prev, [key]: content[key] ?? "" }))
      toast.success("ذخیره شد")
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در ذخیره")
    } finally {
      setSavingKey(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardHeader className="border-b bg-slate-50/60 py-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
              <FileText size={16} className="text-violet-600" />
              ویرایش محتوای سایت
            </CardTitle>
            <div className="flex items-center gap-2">
              {isDirty && (
                <Badge variant="secondary" className="text-[10px]">
                  {dirtyKeys.length} مورد تغییر یافته
                </Badge>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={resetAll}
                disabled={!isDirty || saving}
              >
                <RotateCcw size={14} />
                بازگردانی
              </Button>
              <Button
                size="sm"
                onClick={saveAll}
                disabled={!isDirty || saving}
                className="bg-violet-600 text-white hover:bg-violet-700"
              >
                {saving ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Save size={14} />
                )}
                ذخیره همه
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
             <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
               {CONTENT_KEYS.map((k) => {
                const value = content[k.key] ?? ""
                const dirty = value !== (original[k.key] ?? "")
                return (
                  <div
                    key={k.key}
                    className={cn(
                      "flex flex-col gap-1.5 rounded-lg border bg-white p-3 transition-colors",
                      dirty
                        ? "border-violet-200 bg-violet-50/30"
                        : "border-slate-100",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Label
                        htmlFor={`content-${k.key}`}
                        className="flex items-center gap-2 text-xs font-medium text-slate-600"
                      >
                        {k.label}
                        {dirty && (
                          <span className="size-1.5 rounded-full bg-violet-500" />
                        )}
                      </Label>
                      <code
                        className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500"
                        dir="ltr"
                      >
                        {k.key}
                      </code>
                    </div>
                    {k.multiline ? (
                      <Textarea
                        id={`content-${k.key}`}
                        value={value}
                        onChange={(e) => setValue(k.key, e.target.value)}
                        rows={3}
                        className="text-sm"
                      />
                    ) : (
                      <Input
                        id={`content-${k.key}`}
                        value={value}
                        onChange={(e) => setValue(k.key, e.target.value)}
                        className="text-sm"
                      />
                    )}
                    {dirty && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="mr-auto h-7 w-fit text-xs text-violet-700 hover:bg-violet-100"
                        onClick={() => saveOne(k.key)}
                        disabled={savingKey === k.key}
                      >
                        {savingKey === k.key ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Save size={12} />
                        )}
                        ذخیره این مورد
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

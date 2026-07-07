import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, phone, message } = body

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "نام، ایمیل و پیام الزامی است" },
        { status: 400 }
      )
    }

    // In production, this would send an email or save to database
    // For now, we'll just log and return success
    console.log("[contact] New message:", { name, email, phone, message })

    // TODO: Integrate with email service (e.g., nodemailer, sendgrid)
    // or save to database

    return NextResponse.json({
      success: true,
      message: "پیام شما با موفقیت ارسال شد. با شما تماس خواهیم گرفت."
    })
  } catch (error) {
    console.error("[contact POST]", error)
    return NextResponse.json(
      { error: "خطا در ارسال پیام" },
      { status: 500 }
    )
  }
}
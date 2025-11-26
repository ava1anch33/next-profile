import { NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)
const fromEmail = process.env.FROM_EMAIL

export async function POST(req: NextRequest) {
    try {
        if (!process.env.RESEND_API_KEY) throw new Error('Resend API key not found in config')
        
        const { email, subject, message } = await req.json()
        
        const emailHtml = `
            <div>
                <h1>${subject}</h1>
                <p>Thank you for contacting us!</p>
                <p>New message submitted:</p>
                <p>${message}</p>
            </div>
        `

        if (!fromEmail) throw new Error('no from email in config')
        
        const data = await resend.emails.send({
            from: fromEmail,
            to: email,
            subject: `RE: ${subject}`,
            html: emailHtml
        })
        return NextResponse.json(data)
    } catch (error) {
        return NextResponse.json(error)
    }
}   
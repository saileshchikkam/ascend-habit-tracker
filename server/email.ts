import nodemailer from 'nodemailer'
import { Resend } from 'resend'

type SendArgs = { to: string; subject: string; html: string; text: string }

export async function sendEmail(args: SendArgs) {
  const provider = (process.env.EMAIL_PROVIDER || 'resend').toLowerCase()

  if (provider === 'smtp') {
    const host = process.env.SMTP_HOST
    const user = process.env.SMTP_USER
    const pass = process.env.SMTP_PASS
    if (!host || !user || !pass) {
      throw new Error('SMTP_HOST, SMTP_USER, SMTP_PASS required for SMTP provider.')
    }
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user, pass },
    })
    await transporter.sendMail({
      from: process.env.SMTP_FROM || user,
      to: args.to,
      subject: args.subject,
      html: args.html,
      text: args.text,
    })
    return
  }

  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM
  if (!apiKey || !from) {
    throw new Error('RESEND_API_KEY and RESEND_FROM required (or set EMAIL_PROVIDER=smtp).')
  }
  const resend = new Resend(apiKey)
  const { error } = await resend.emails.send({
    from,
    to: args.to,
    subject: args.subject,
    html: args.html,
    text: args.text,
  })
  if (error) throw new Error(error.message)
}

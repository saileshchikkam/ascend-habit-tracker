import twilio from 'twilio'

export async function sendSms(args: { to: string; body: string }) {
  const sid = process.env.TWILIO_ACCOUNT_SID
  const token = process.env.TWILIO_AUTH_TOKEN
  const from = process.env.TWILIO_FROM
  if (!sid || !token || !from) {
    throw new Error('TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM required.')
  }
  const client = twilio(sid, token)
  await client.messages.create({ to: args.to, from, body: args.body })
}

import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { sendEmail } from './email.js'
import { sendSms } from './sms.js'
import { buildDailyEmailHtml } from './templates.js'

const app = express()
const port = Number(process.env.PORT || 8787)

app.use(cors({origin: ['http://localhost:5173','http://127.0.0.1:5173']}))
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'ascend-api' })
})

app.post('/api/email/test', async (req, res) => {
  try {
    const { to, streak = 0 } = req.body as { to?: string; streak?: number }
    if (!to) return res.status(400).json({ error: 'Missing "to" email address.' })
    const html = buildDailyEmailHtml({
      streak,
      headline: `Day ${streak} Strong`,
      subtitle: "Don't break the chain — log today's progress in ASCEND.",
    })
    await sendEmail({
      to,
      subject: 'ASCEND • Test reminder',
      html,
      text: `Day ${streak} Strong. Track today's progress in ASCEND.`,
    })
    res.json({ ok: true })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Email failed'
    res.status(500).json({ error: message })
  }
})

app.post('/api/email/daily', async (req, res) => {
  try {
    const { to, streak = 0, stats } = req.body as {
      to?: string
      streak?: number
      stats?: { completed: number; total: number }
    }
    if (!to) return res.status(400).json({ error: 'Missing "to".' })
    const html = buildDailyEmailHtml({
      streak,
      headline: 'Daily discipline pulse',
      subtitle: stats
        ? `${stats.completed}/${stats.total} habits completed yesterday.`
        : 'Your future self is watching the scoreboard.',
    })
    await sendEmail({
      to,
      subject: 'ASCEND • Daily reminder',
      html,
      text: `Streak ${streak}. Open ASCEND and execute.`,
    })
    res.json({ ok: true })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Email failed'
    res.status(500).json({ error: message })
  }
})

app.post('/api/sms/test', async (req, res) => {
  try {
    const { to, streak = 0 } = req.body as { to?: string; streak?: number }
    if (!to) return res.status(400).json({ error: 'Missing "to" phone number.' })
    await sendSms({
      to,
      body: `ASCEND: Day ${streak} Strong. Don't break the chain — track today.`,
    })
    res.json({ ok: true })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'SMS failed'
    res.status(500).json({ error: message })
  }
})

app.post('/api/sms/alert', async (req, res) => {
  try {
    const { to, body } = req.body as { to?: string; body?: string }
    if (!to || !body) return res.status(400).json({ error: 'Missing "to" or "body".' })
    await sendSms({ to, body })
    res.json({ ok: true })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'SMS failed'
    res.status(500).json({ error: message })
  }
})

app.listen(port, '127.0.0.1', () => {
  console.log(`ASCEND API listening on http://localhost:${port}`)
})

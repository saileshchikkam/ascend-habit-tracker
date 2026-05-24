import { ExternalLink } from 'lucide-react'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-white/5 py-8 text-center mt-10">
      <div className="flex flex-col items-center justify-center gap-4">
        <p className="text-sm text-v-muted">
          &copy; {currentYear} Sailesh Chikkam. All rights reserved.
        </p>
        <a
          href="https://www.linkedin.com/in/sailesh-chikkam-ba58952ab"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-v-muted hover:text-white transition-colors duration-200"
          title="Visit my LinkedIn"
        >
          <ExternalLink className="h-4 w-4" />
          <span className="text-sm font-medium">Connect on LinkedIn</span>
        </a>
      </div>
    </footer>
  )
}

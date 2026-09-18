import './globals.css'
import { Plus_Jakarta_Sans } from 'next/font/google'

const plusJakartaSans = Plus_Jakarta_Sans({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-plus-jakarta'
})

export const metadata = {
  title: 'CAFE SIR',
  description: 'CAFE SIR',
}

export default function RootLayout({ children }) {
  return (
    <html lang="tr" className={plusJakartaSans.variable}>
      <body className="font-sans antialiased bg-cafe-50 text-cafe-900 selection:bg-cafe-500 selection:text-white">
        {children}
      </body>
    </html>
  )
}


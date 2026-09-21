import './globals.css'
import { Plus_Jakarta_Sans } from 'next/font/google'

const plusJakartaSans = Plus_Jakarta_Sans({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-plus-jakarta'
})

export const metadata = {
  title: 'CAFE SIR - QR Menü',
  description: 'Açıklama.',
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="tr" className={plusJakartaSans.variable}>
      <body className="font-sans antialiased bg-stone-950 text-stone-100 selection:bg-gold-500 selection:text-stone-950">
        {children}
      </body>
    </html>
  )
}


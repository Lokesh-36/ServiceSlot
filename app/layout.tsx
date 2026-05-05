import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AuthProvider } from '@/lib/auth-context'
import { BookingsProvider } from '@/lib/bookings-context'
import './globals.css'

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
  title: 'ServiceSlot - Hyper-Local Home Services',
  description: 'Book trusted home service professionals near you. Electricians, plumbers, cleaners and more at your doorstep.',
  keywords: 'home services, electrician, plumber, cleaning, repair, booking',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <AuthProvider>
          <BookingsProvider>
            {children}
          </BookingsProvider>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}

import { cn } from '../lib/utils'
import Header from './Header'
import Footer from './Footer'

interface LayoutProps {
  children: React.ReactNode
  className?: string
}

export default function Layout({ children, className }: LayoutProps) {
  return (
    <>
      <Header />
      <main className={cn(className)}>
        {children}
      </main>
      <Footer />
    </>
  )
}
import { cn } from '../lib/utils'
import ThemeSwitcher from './ThemeSwitcher'
import { SiX, SiGithub } from '@icons-pack/react-simple-icons'

interface FooterProps {
  className?: string
}

export default function Footer({ className }: FooterProps) {
  const currentYear = new Date().getFullYear()

  return (
    <footer className={cn(
      'footer sm:footer-horizontal footer-center bg-base-300 text-base-content p-4',
      className
    )}>
      <aside>
        <p>Copyright © {currentYear} - made by rafaoli</p>
        <nav className="flex flex-col sm:flex-row gap-4 mt-2 justify-center items-center">
          <div className="flex gap-4">
            <a
              href="https://x.com/RafaOlivares77"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow on X (Twitter)"
              className="text-base-content hover:text-primary transition-colors duration-200"
            >
              <SiX className="w-6 h-6" />
            </a>
            <a
              href="https://github.com/raolgon/recounty"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View on GitHub"
              className="text-base-content hover:text-primary transition-colors duration-200"
            >
              <SiGithub className="w-6 h-6" />
            </a>
          </div>
          <div className="divider divider-horizontal hidden sm:flex" />
          <ThemeSwitcher />
        </nav>
      </aside>
    </footer>
  )
}
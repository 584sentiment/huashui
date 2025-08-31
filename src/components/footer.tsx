import { cn } from '@/lib/utils'

export default async function Footer(props: { className?: string }) {
  const { className } = props
  const year = new Date().getFullYear()
  return (
    <footer className={cn('sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t', className)}>
      <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
        ©{year} 划水AI, All rights reserved. <span>鲁ICP备2025155521号</span>
      </p>
    </footer>
  )
}

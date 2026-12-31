const VARIANTS = {
  primary: 'bg-ink text-white hover:bg-black disabled:bg-ink/30',
  secondary: 'border border-line bg-white hover:border-ink/30 hover:bg-canvas disabled:text-muted/50 disabled:hover:border-line disabled:hover:bg-white',
  ghost: 'text-muted hover:bg-ink/5 hover:text-ink disabled:opacity-40',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 disabled:bg-rose-300',
}

const SIZES = {
  sm: 'h-8 gap-1.5 rounded-md px-2.5 text-[13px]',
  md: 'h-10 gap-2 rounded-lg px-4 text-sm',
}

export default function Button({ variant = 'primary', size = 'md', className = '', ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    />
  )
}

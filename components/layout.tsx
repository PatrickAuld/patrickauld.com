import Meta from './meta'
import DarkModeToggle from './dark-mode-toggle'

type Props = {
  preview?: boolean
  children: React.ReactNode
}

const Layout = ({ preview, children }: Props) => {
  return (
    <>
      <Meta />
      <div className="journal min-h-screen w-full transition-colors duration-200">
        <DarkModeToggle />
        <main className="w-full">{children}</main>
      </div>
    </>
  )
}

export default Layout

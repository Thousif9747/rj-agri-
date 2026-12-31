import { Outlet } from 'react-router-dom'
import AppHeader from './AppHeader'
import Footer from './Footer'
import BottomNavigation from './BottomNavigation'
import FestivalThemeLayer, { useFestivalTheme } from '../festival/FestivalThemeLayer'

export default function MainLayout() {
  const theme = useFestivalTheme()
  return (
    <div className={`min-h-screen flex flex-col bg-[#FAF8F2] ${theme ? 'festival-shell' : ''}`} style={theme ? {
      '--festival-primary': theme.primary_color,
      '--festival-accent': theme.accent_color,
      '--festival-background': theme.background_color,
    } : undefined}>
      <AppHeader />
      <FestivalThemeLayer theme={theme} />
      <main className="flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] md:pb-0">
        <Outlet />
      </main>
      <Footer />
      <BottomNavigation />
    </div>
  )
}

import { Outlet } from 'react-router-dom'
import AppHeader from './AppHeader'
import Footer from './Footer'
import BottomNavigation from './BottomNavigation'

export default function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2]">
      <AppHeader />
      <main className="flex-1 pt-[92px] md:pt-[126px] pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] md:pb-0">
        <Outlet />
      </main>
      <Footer />
      <BottomNavigation />
    </div>
  )
}

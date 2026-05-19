export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white mt-12">
      <div className="container mx-auto px-4 max-w-6xl py-6 text-sm text-gray-500 flex items-center justify-between">
        <span>© {new Date().getFullYear()} Norden News</span>
        <span>🇳🇴 🇸🇪 🇩🇰</span>
      </div>
    </footer>
  )
}

export const metadata = {
  title: 'News Feed',
  description: 'A dynamically updated news feed in text format',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

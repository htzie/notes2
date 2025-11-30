import "./globals.css";

export const metadata = {
  title: "Notes2",
  description: "Simple notes app"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
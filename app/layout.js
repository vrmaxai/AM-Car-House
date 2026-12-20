/* =====================================================================
   ROOT LAYOUT — AM Car House (City Center, Gwalior, Madhya Pradesh)
   PPF · Ceramic Coating · Denting & Painting · Tyres & Alloy Wheels
   ===================================================================== */

export const metadata = {
  title: "AM Car House | AI Review Generator",
  description:
    "Share your experience with AM Car House near City Center Bridge, City Center, Gwalior, Madhya Pradesh 474002 — Garware & black matte PPF, ceramic coating, denting & painting, insurance repairs, foam & steam wash, two-wheeler PPF, alloy wheels, alignment & balancing, tyres and accessories.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f8f1ea",
        }}
      >
        {children}
      </body>
    </html>
  );
}

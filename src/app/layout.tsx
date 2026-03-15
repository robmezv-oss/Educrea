import type { Metadata } from "next";
import "./globals.css";
import Navbar from "../components/Navbar";

export const metadata: Metadata = {
  title: "Educrea | Tareas Dirigidas y Refuerzo Académico",
  description: "En EDUCREA transformamos las dudas en confianza. Centro de Tareas Dirigidas, nivelación escolar, y actividades lúdicas para niños en Caracas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}

function Footer() {
  return (
    <footer className="bg-green py-8 text-center" style={{ marginTop: '4rem', color: 'white' }}>
      <div className="container">
        <h3 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>Tareas Dirigidas Educrea</h3>
        <p style={{ opacity: 0.8, marginBottom: '2rem' }}>Urb. El Peñón, Baruta - Caracas<br/>(0412) 9700288</p>
        <div className="flex justify-center gap-4">
          <a href="/admin" style={{ opacity: 0.5, fontSize: '0.875rem' }}>Acceso Admin</a>
        </div>
        <p style={{ marginTop: '2rem', opacity: 0.6, fontSize: '0.875rem' }}>© {new Date().getFullYear()} Educrea. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}

function FloatingWhatsApp() {
  const msg = encodeURIComponent("Hola, me gustaría solicitar información y aclarar algunas dudas sobre Educrea.");
  return (
    <a href={`https://wa.me/584129700288?text=${msg}`} target="_blank" rel="noopener noreferrer" className="animate-pulse" style={{
      position: 'fixed',
      bottom: '2rem',
      right: '2rem',
      backgroundColor: '#25D366',
      color: 'white',
      width: '60px',
      height: '60px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: 'var(--shadow-lg)',
      zIndex: 1000,
    }}>
      <svg viewBox="0 0 24 24" width="35" height="35" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
      </svg>
    </a>
  );
}

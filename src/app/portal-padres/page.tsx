"use client";

import { useState, useEffect } from 'react';
import { db, auth } from '../../lib/firebase';
import { collection, onSnapshot, query, orderBy, where, getDocs } from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from 'firebase/auth';

export default function PortalPadres() {
  const [activeTab, setActiveTab] = useState('muro'); // 'muro' o 'tips'
  const [logros, setLogros] = useState<any[]>([]);
  const [user, setUser] = useState<any | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null); // null = checking, true = yes, false = no

  // Demo tips (can be moved to DB later)
  const tips = [
    { id: 1, titulo: "Cómo crear el entorno de aprendizaje ideal en casa", contenido: "El cerebro de un niño es como una esponja. Trata de mantener un rincón específico para sus deberes, sin TV cerca y con buena iluminación. ¡Verás cómo mejora su concentración!", autor: "Lic. Karelis Leal", fecha: "5 Feb" },
    { id: 2, titulo: "Convertir el estrés en aprendizaje", contenido: "Sabemos que puedes llegar agotado del trabajo. Cuando tu hijo pregunte algo que no sepas, en vez de estresarte, dile: '¡Vamos a investigarlo juntos!'. Esto fomenta la curiosidad.", autor: "Lic. Karelis Leal", fecha: "18 Feb" }
  ];

  useEffect(() => {
    // Listen to live Muro accomplishments
    const q = query(collection(db, 'muro'), orderBy('timestamp', 'desc'));
    const unsubMuro = onSnapshot(q, (snapshot: any) => {
      if (snapshot.empty) {
        // Initial mock state if DB is empty
        setLogros([
          { id: 'mock1', nino: "Luis Pérez", fecha: "Ayer", descripcion: "¡Luis logró hacer su maqueta del Sistema Solar completamente solo! Muy concentrado y aplicando todo lo aprendido sobre los planetas. 🪐", emoji: "🎨" },
        ]);
        return;
      }
      
      const liveData = snapshot.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
      setLogros(liveData);
    });

    // Check Authentication state
    const unsubAuth = onAuthStateChanged(auth, async (currentUser: any) => {
      setUser(currentUser);
      if (currentUser) {
        // If logged in, check if authorized
        await checkAuthorization(currentUser.email);
      } else {
        setIsAuthorized(null);
      }
      setAuthLoading(false);
    });

    return () => {
      unsubMuro();
      unsubAuth();
    };
  }, []);

  const checkAuthorization = async (email: string) => {
    try {
      const q = query(
        collection(db, 'inscripciones'), 
        where('correoGoogle', '==', email),
        where('estado', '==', 'Aprobado')
      );
      const querySnapshot = await getDocs(q);
      setIsAuthorized(!querySnapshot.empty);
    } catch (error) {
      console.error("Error al verificar autorización:", error);
      setIsAuthorized(false);
    }
  };

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      alert('Error al iniciar sesión con Google.');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  if (authLoading) {
    return <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Cargando portal...</div>;
  }

  if (!user) {
    return (
      <div className="py-24" style={{ minHeight: '80vh', backgroundColor: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="card animate-fade-in text-center" style={{ maxWidth: '400px', width: '100%' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👨‍👩‍👧</div>
          <h2 className="text-purple" style={{ marginBottom: '1rem' }}>Portal de Padres</h2>
          <p style={{ color: 'var(--color-text-light)', marginBottom: '2rem' }}>Inicia sesión para ver el progreso de tu hijo de forma privada y segura.</p>
          <button onClick={handleLogin} className="btn" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', backgroundColor: 'white', border: '1px solid var(--color-border)', color: 'black' }}>
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{ width: '20px' }} />
            Continuar con Google
          </button>
        </div>
      </div>
    );
  }

  if (isAuthorized === false) {
    return (
      <div className="py-24" style={{ minHeight: '80vh', backgroundColor: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="card animate-fade-in text-center" style={{ maxWidth: '500px', width: '100%' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔒</div>
          <h2 className="text-purple" style={{ marginBottom: '1rem' }}>Acceso Restringido</h2>
          <p style={{ color: 'var(--color-text)', marginBottom: '1rem' }}>
            Lo sentimos, el correo <strong>{user.email}</strong> no está asociado a una inscripción aprobada en Educrea.
          </p>
          <div style={{ backgroundColor: 'rgba(244, 192, 59, 0.1)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem', fontSize: '0.9rem' }}>
            <p><strong>¿Qué puede estar pasando?</strong></p>
            <ul style={{ textAlign: 'left', marginTop: '0.5rem' }}>
              <li>Tu inscripción aún no ha sido aprobada por Karelis.</li>
              <li>El correo que usaste en el formulario no coincide con este.</li>
            </ul>
          </div>
          <div className="flex flex-col gap-3">
            <button onClick={handleLogout} className="btn" style={{ width: '100%', border: '1px solid var(--color-border)' }}>Probar con otra cuenta</button>
            <a href="/" className="btn btn-primary" style={{ width: '100%' }}>Volver al Inicio</a>
          </div>
        </div>
      </div>
    );
  }

  if (isAuthorized === null) {
    return <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Verificando acceso...</div>;
  }

  return (
    <div className="py-24" style={{ minHeight: '80vh', backgroundColor: 'var(--color-bg)' }}>
      <div className="container" style={{ maxWidth: '1000px' }}>
        <header className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
          <div>
            <h1 className="text-purple" style={{ fontSize: '2.5rem' }}>Portal de Padres 👨‍👩‍👧</h1>
            <p style={{ color: 'var(--color-text-light)', fontSize: '1.1rem' }}>Sigue de cerca el progreso de tu hijo</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <img src={user.photoURL || ''} alt={user.displayName || 'Usuario'} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.displayName?.split(' ')[0] || 'Familia'}</span>
                <button onClick={handleLogout} style={{ fontSize: '0.75rem', background: 'none', border: 'none', color: 'var(--color-text-light)', cursor: 'pointer', textAlign: 'left', padding: 0, textDecoration: 'underline' }}>Salir</button>
              </div>
            </div>
          </div>
        </header>

        {/* Tabs */}
        <div className="flex gap-4" style={{ marginBottom: '2rem', borderBottom: '2px solid var(--color-border)' }}>
          <button 
            className="flex items-center gap-2" 
            style={{ padding: '1rem 2rem', fontWeight: 600, borderBottom: activeTab === 'muro' ? '4px solid var(--color-yellow)' : '4px solid transparent', color: activeTab === 'muro' ? 'var(--color-purple)' : 'var(--color-text-light)', transition: 'all 0.2s', borderTop: 'none', borderLeft: 'none', borderRight: 'none', background: 'none' }}
            onClick={() => setActiveTab('muro')}
          >
            📸 Muro de Logros
          </button>
          <button 
            className="flex items-center gap-2" 
            style={{ padding: '1rem 2rem', fontWeight: 600, borderBottom: activeTab === 'tips' ? '4px solid var(--color-yellow)' : '4px solid transparent', color: activeTab === 'tips' ? 'var(--color-purple)' : 'var(--color-text-light)', transition: 'all 0.2s', borderTop: 'none', borderLeft: 'none', borderRight: 'none', background: 'none' }}
            onClick={() => setActiveTab('tips')}
          >
            💡 Tips Educativos
          </button>
        </div>

        {/* Content */}
        {activeTab === 'muro' && (
          <div className="animate-fade-in">
            <div style={{ backgroundColor: 'rgba(41, 141, 102, 0.1)', padding: '1rem 2rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '2rem' }}>🏆</span>
              <p style={{ margin: 0 }}>Bienvenido al muro privado. Aquí publicamos los momentos más especiales de tus pequeños durante sus horas de estudio.</p>
            </div>

            <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
              {logros.map(logro => (
                <div key={logro.id} className="card" style={{ padding: '0', overflow: 'hidden' }}>
                  {logro.imagenUrl ? (
                    <div style={{ height: '220px', backgroundImage: `url(${logro.imagenUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                       <div style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: 'var(--color-yellow)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', boxShadow: 'var(--shadow-md)' }}>
                         {logro.emoji || '⭐'}
                       </div>
                    </div>
                  ) : (
                    <div style={{ backgroundColor: 'var(--color-yellow)', height: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem' }}>
                      {logro.emoji || '⭐'}
                    </div>
                  )}
                  <div className="p-4" style={{ padding: '1.5rem' }}>
                    <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem' }}>
                      <h3 style={{ fontSize: '1.25rem', color: 'var(--color-purple)' }}>{logro.nino}</h3>
                      <span style={{ fontSize: '0.875rem', color: 'var(--color-text-light)' }}>{logro.fecha}</span>
                    </div>
                    <p style={{ color: 'var(--color-text)', lineHeight: 1.5 }}>{logro.descripcion}</p>
                    <div className="mt-4 flex gap-2">
                       <button className="btn" style={{ fontSize: '0.875rem', padding: '0.5rem 1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-bg)' }}>❤️ Me encanta</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'tips' && (
          <div className="animate-fade-in" style={{ display: 'grid', gap: '1.5rem' }}>
            {tips.map(tip => (
              <div key={tip.id} className="card" style={{ borderLeft: '4px solid var(--color-green)' }}>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--color-green)' }}>{tip.titulo}</h3>
                <p style={{ color: 'var(--color-text-light)', fontSize: '0.875rem', marginBottom: '1rem' }}>Por {tip.autor} • {tip.fecha}</p>
                <p style={{ color: 'var(--color-text)', lineHeight: 1.6 }}>{tip.contenido}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      <style>{`
        .animate-fade-in { animation: fadeIn 0.3s ease-in-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

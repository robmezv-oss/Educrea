"use client";

import { useState, useEffect } from 'react';
import { db, storage } from '../../lib/firebase';
import { collection, onSnapshot, addDoc, serverTimestamp, setDoc, doc, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('inscripciones');
  const [inscripciones, setInscripciones] = useState<any[]>([]);
  const [nuevoMuro, setNuevoMuro] = useState({ nino: '', descripcion: '', emoji: '🎨' });
  const [muroImage, setMuroImage] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [landingConfig, setLandingConfig] = useState({ 
    heroTitle: 'Clases de Apoyo y', 
    heroSubtitle: 'Tareas Dirigidas', 
    heroText: 'Transformamos las dudas en confianza. Ayudamos a los pequeños a organizar su tiempo y mejorar su rendimiento académico mientras se divierten aprendiendo.',
    aboutText1: '¡Hola, familia! ✨ Soy Karelis, y mi misión es transformar el aprendizaje en una experiencia emocionante para los más pequeños.',
    aboutText2: 'Ofrezco apoyo escolar personalizado, técnicas de estudio creativas y un ambiente seguro y divertido para preguntar y aprender. ¡Me encantaría conocer a tus peques y ayudarlos a brillar! 🌟'
  });
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  useEffect(() => {
    // Listen to inscripciones
    const unsubInsc = onSnapshot(collection(db, 'inscripciones'), (snapshot: any) => {
      const liveData = snapshot.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
      // Sort newest first
      liveData.sort((a: any, b: any) => new Date(b.fechaRegistro).getTime() - new Date(a.fechaRegistro).getTime());
      setInscripciones(liveData);
    });

    // Listen to config
    const unsubConfig = onSnapshot(doc(db, 'config', 'landing'), (docSnap: any) => {
      if (docSnap.exists()) {
        setLandingConfig(docSnap.data() as any);
      }
    });

    return () => {
      unsubInsc();
      unsubConfig();
    };
  }, []);

  const handleGuardarConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingConfig(true);
    try {
      await setDoc(doc(db, 'config', 'landing'), landingConfig);
      alert('¡Textos actualizados exitosamente!');
    } catch (error) {
      console.error(error);
      alert('Error al guardar configuración');
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleAprobar = async (id: string, nino: string, tel: string) => {
    // Actualizar estado en Firebase (Pendiente -> Aprobado)
    const ref = doc(db, 'inscripciones', id);
    await setDoc(ref, { estado: 'Aprobado' }, { merge: true });
    alert("Inscripción aprobada exitosamente ✅");
    const msg = encodeURIComponent(`¡Hola! Nos alegra informarte que la inscripción de ${nino} en Educrea ha sido confirmada con éxito. ¡Bienvenidos a la familia! 🌟`);
    window.open(`https://wa.me/${tel.replace(/\D/g,'')}?text=${msg}`, '_blank');
  };

  const handleBorrar = async (id: string, nino: string) => {
    if (window.confirm(`¿Estás seguro de que deseas borrar la inscripción de ${nino}? Esta acción no se puede deshacer.`)) {
      try {
        await deleteDoc(doc(db, 'inscripciones', id));
        alert("Inscripción borrada exitosamente 🗑️");
      } catch (error) {
        console.error("Error al borrar inscripción:", error);
        alert("Error al borrar la inscripción.");
      }
    }
  };

  const handlePublicarMuro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoMuro.nino || !nuevoMuro.descripcion) return;
    
    setIsSubmitting(true);
    try {
      let imagenUrl = null;
      if (muroImage) {
        const imageRef = ref(storage, `muro/${Date.now()}_${muroImage.name}`);
        await uploadBytes(imageRef, muroImage);
        imagenUrl = await getDownloadURL(imageRef);
      }

      await addDoc(collection(db, 'muro'), {
        ...nuevoMuro,
        imagenUrl,
        fecha: new Date().toLocaleDateString('es-VE', { month: 'short', day: 'numeric' }),
        timestamp: serverTimestamp()
      });
      alert('¡Publicación creada en el Muro!');
      setNuevoMuro({ nino: '', descripcion: '', emoji: '🎨' });
      setMuroImage(null);
    } catch (e) {
      console.error(e);
      alert('Error al publicar');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f2f5', padding: '1rem' }}>
        <div className="card animate-fade-in" style={{ maxWidth: '400px', width: '100%', textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔒</div>
          <h2 className="text-purple" style={{ marginBottom: '1.5rem' }}>Acceso Administrativo</h2>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (passwordInput === 'karelis123') {
              setIsAuthenticated(true);
            } else {
              alert('Contraseña incorrecta');
            }
          }}>
            <div className="form-group">
              <input 
                type="password" 
                placeholder="Ingresa la contraseña" 
                value={passwordInput} 
                onChange={(e) => setPasswordInput(e.target.value)} 
                required 
                style={{ textAlign: 'center', fontSize: '1.2rem', letterSpacing: '2px' }}
              />
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-light)', marginTop: '0.5rem' }}>La contraseña es: karelis123</p>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Entrar al Panel</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="py-16 flex" style={{ minHeight: '100vh', backgroundColor: '#f0f2f5' }}>
      
      {/* Sidebar Admin (Visible on desktop, simplified on mobile) */}
      <aside className="admin-sidebar" style={{ width: '250px', backgroundColor: 'var(--color-purple)', color: 'white', padding: '2rem', borderTopRightRadius: '2rem', borderBottomRightRadius: '2rem', display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'var(--color-yellow)', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>👑</div>
          <h2 style={{ fontSize: '1.25rem' }}>Hola, Karelis</h2>
          <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>Administradora</p>
        </div>

        <nav className="flex-col gap-2 flex">
          <button 
            onClick={() => setActiveTab('inscripciones')}
            style={{ width: '100%', textAlign: 'left', padding: '1rem', borderRadius: 'var(--radius-md)', backgroundColor: activeTab === 'inscripciones' ? 'rgba(255,255,255,0.2)' : 'transparent', color: 'white', transition: 'all 0.2s', border: 'none', cursor: 'pointer' }}>
            📋 Inscripciones
          </button>
          <button 
            onClick={() => setActiveTab('muro')}
            style={{ width: '100%', textAlign: 'left', padding: '1rem', borderRadius: 'var(--radius-md)', backgroundColor: activeTab === 'muro' ? 'rgba(255,255,255,0.2)' : 'transparent', color: 'white', transition: 'all 0.2s', border: 'none', cursor: 'pointer' }}>
            📸 Publicar Muro
          </button>
          <button 
            onClick={() => setActiveTab('config')}
            style={{ width: '100%', textAlign: 'left', padding: '1rem', borderRadius: 'var(--radius-md)', backgroundColor: activeTab === 'config' ? 'rgba(255,255,255,0.2)' : 'transparent', color: 'white', transition: 'all 0.2s', border: 'none', cursor: 'pointer' }}>
            ⚙️ Ajustes (Landing)
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '2rem', overflowX: 'auto' }}>
        
        {activeTab === 'inscripciones' && (
          <div className="animate-fade-in">
            <h1 className="text-purple" style={{ fontSize: '2rem', marginBottom: '2rem' }}>Gestión de Inscripciones y Pagos</h1>
            
            <div className="card" style={{ padding: '0', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                <thead style={{ backgroundColor: 'var(--color-bg)' }}>
                  <tr>
                    <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>Alumno / Nivel</th>
                    <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>Horario & Mod.</th>
                    <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>Representante / Telf / Email</th>
                    <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>Pago Móvil (Ref)</th>
                    <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>Estado</th>
                    <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {inscripciones.length === 0 ? (
                    <tr><td colSpan={6} style={{ padding: '1rem', textAlign: 'center' }}>No hay inscripciones aún...</td></tr>
                  ) : inscripciones.map(ins => (
                    <tr key={ins.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '1rem' }}>
                        <strong>{ins.nombreNino}</strong> ({ins.edad} años)<br/>
                        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-light)' }}>{ins.nivel}</span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        {ins.horario}<br/>
                        <span style={{ fontSize: '0.875rem', color: 'var(--color-purple)', fontWeight: 'bold' }}>{ins.modalidad}</span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        {ins.nombreRepresentante}<br/>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <a href={`https://wa.me/${ins.telefono.replace(/\D/g,'')}`} target="_blank" style={{ fontSize: '0.875rem', color: 'var(--color-green)', textDecoration: 'underline' }}>{ins.telefono}</a>
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', fontStyle: 'italic' }}>{ins.correoGoogle}</span>
                        </div>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ backgroundColor: 'var(--color-bg)', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.875rem', display: 'inline-block' }}>
                          <strong>{ins.banco}</strong>: #{ins.referencia}<br/>
                          <span style={{ color: 'var(--color-text-light)' }}>{ins.monto} Bs - {ins.fechaPago}</span>
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ 
                          padding: '0.25rem 0.75rem', 
                          borderRadius: 'var(--radius-pill)', 
                          fontSize: '0.875rem', 
                          fontWeight: 'bold',
                          backgroundColor: ins.estado === 'Aprobado' ? 'rgba(41, 141, 102, 0.1)' : 'rgba(244, 192, 59, 0.2)',
                          color: ins.estado === 'Aprobado' ? 'var(--color-green)' : '#d4af37'
                        }}>
                          {ins.estado || 'Pendiente'}
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {ins.estado !== 'Aprobado' && (
                            <button onClick={() => handleAprobar(ins.id, ins.nombreNino, ins.telefono)} className="btn" style={{ fontSize: '0.75rem', padding: '0.5rem 1rem', backgroundColor: 'var(--color-green)', color: 'white' }}>
                              Aprobar
                            </button>
                          )}
                          <button onClick={() => handleBorrar(ins.id, ins.nombreNino)} className="btn" style={{ fontSize: '0.75rem', padding: '0.5rem 1rem', backgroundColor: '#e53e3e', color: 'white' }}>
                            Borrar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'muro' && (
          <div className="animate-fade-in">
             <h1 className="text-purple" style={{ fontSize: '2rem', marginBottom: '2rem' }}>Crear Contenido (Muro de Logros)</h1>
             <form onSubmit={handlePublicarMuro} className="card" style={{ maxWidth: '600px' }}>
                <div className="form-group">
                  <label>Título / Alumno</label>
                  <input type="text" value={nuevoMuro.nino} onChange={(e) => setNuevoMuro({...nuevoMuro, nino: e.target.value})} required placeholder="Ej: Proyecto de ciencias de Mateo" />
                </div>
                <div className="form-group">
                  <label>Descripción del avance</label>
                  <textarea rows={4} value={nuevoMuro.descripcion} onChange={(e) => setNuevoMuro({...nuevoMuro, descripcion: e.target.value})} required placeholder="Escribe lo que lograron hoy..." />
                </div>
                <div className="form-group">
                  <label>Emoji del logro</label>
                  <select value={nuevoMuro.emoji} onChange={(e) => setNuevoMuro({...nuevoMuro, emoji: e.target.value})}>
                    <option value="🎨">🎨 Arte / Creatividad</option>
                    <option value="⭐">⭐ Excelente Trabajo</option>
                    <option value="🎒">🎒 Tareas Listas</option>
                    <option value="🔬">🔬 Ciencias / Lógica</option>
                    <option value="🏆">🏆 Gran Logro</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Foto Adicional (Opcional)</label>
                  <input type="file" accept="image/*" onChange={(e) => setMuroImage(e.target.files ? e.target.files[0] : null)} />
                </div>
                <button type="submit" disabled={isSubmitting} className="btn btn-secondary" style={{ width: '100%' }}>
                  {isSubmitting ? 'Publicando...' : 'Publicar en el Muro'}
                </button>
             </form>
          </div>
        )}

        {activeTab === 'config' && (
          <div className="animate-fade-in">
             <h1 className="text-purple" style={{ fontSize: '2rem', marginBottom: '2rem' }}>Ajustes de la App (Textos de la Página Principal)</h1>
             <form onSubmit={handleGuardarConfig} className="card">
               <h3 className="text-green" style={{ marginBottom: '1rem' }}>Sección Principal (Inicio)</h3>
               <div className="form-group">
                 <label>Título Principal</label>
                 <input type="text" value={landingConfig.heroTitle} onChange={(e) => setLandingConfig({...landingConfig, heroTitle: e.target.value})} required />
               </div>
               <div className="form-group">
                 <label>Subtítulo Destacado (Texto Morado)</label>
                 <input type="text" value={landingConfig.heroSubtitle} onChange={(e) => setLandingConfig({...landingConfig, heroSubtitle: e.target.value})} required />
               </div>
               <div className="form-group">
                 <label>Descripción Principal</label>
                 <textarea rows={3} value={landingConfig.heroText} onChange={(e) => setLandingConfig({...landingConfig, heroText: e.target.value})} required />
               </div>

               <h3 className="text-green" style={{ margin: '2rem 0 1rem' }}>Sección "¿Quiénes Somos?" (Karelis)</h3>
               <div className="form-group">
                 <label>Párrafo 1</label>
                 <textarea rows={3} value={landingConfig.aboutText1} onChange={(e) => setLandingConfig({...landingConfig, aboutText1: e.target.value})} required />
               </div>
               <div className="form-group">
                 <label>Párrafo 2</label>
                 <textarea rows={3} value={landingConfig.aboutText2} onChange={(e) => setLandingConfig({...landingConfig, aboutText2: e.target.value})} required />
               </div>

               <button type="submit" className="btn btn-secondary" disabled={isSavingConfig} style={{ width: '100%', marginTop: '1rem' }}>
                 {isSavingConfig ? 'Guardando...' : 'Guardar Cambios'}
               </button>
             </form>
          </div>
        )}

      </main>
      <style>{`
        @media (max-width: 768px) {
          .py-16.flex { flex-direction: column; }
          .admin-sidebar { width: 100% !important; border-radius: 0 !important; position: static !important; }
        }
      `}</style>
    </div>
  );
}

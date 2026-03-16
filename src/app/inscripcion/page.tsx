"use client";

import { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { collection, addDoc, getDocs, doc, setDoc, onSnapshot, updateDoc, increment } from 'firebase/firestore';

export default function Inscripcion() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    nombreNino: '',
    edad: '',
    nivel: '',
    horario: '',
    horarioId: '',
    modalidad: 'Presencial',
    nombreRepresentante: '',
    telefono: '',
    correoGoogle: '',
    banco: '',
    referencia: '',
    monto: '',
    fechaPago: ''
  });
  const [horarios, setHorarios] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize or fetch live schedules
  useEffect(() => {
    const horariosRef = collection(db, 'horarios');
    
    // Subscribe to real-time updates
    const unsubscribe = onSnapshot(horariosRef, async (snapshot: any) => {
      if (snapshot.empty) {
        // Seed default data if empty (for demo purposes)
        const defaults = [
          { id: 'h1', nombre: 'Mañana (8:00 AM - 12:00 PM)', cupos: 5 },
          { id: 'h2', nombre: 'Tarde (1:00 PM - 5:00 PM)', cupos: 5 },
          { id: 'h3', nombre: 'Plan Vacacional Completo', cupos: 0 }
        ];
        
        for (const h of defaults) {
          await setDoc(doc(db, 'horarios', h.id), h);
        }
      } else {
        const liveHorarios = snapshot.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
        setHorarios(liveHorarios);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleNext = () => setStep(s => s + 1);
  const handlePrev = () => setStep(s => s - 1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // 1. Guarda la inscripción
      await addDoc(collection(db, 'inscripciones'), {
        ...formData,
        estado: 'Pendiente',
        fechaRegistro: new Date().toISOString()
      });

      // 2. Reduce el cupo del horario seleccionado
      if (formData.horarioId) {
        const horarioRef = doc(db, 'horarios', formData.horarioId);
        await updateDoc(horarioRef, {
          cupos: increment(-1)
        });
      }

      setStep(4); // Success screen
    } catch (error) {
      console.error("Error al guardar:", error);
      alert("Hubo un error al procesar tu inscripción. Por favor intenta de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleHorarioChange = (h: any) => {
    setFormData({ ...formData, horario: h.nombre, horarioId: h.id });
  };

  return (
    <div className="py-24" style={{ minHeight: '80vh' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <h1 className="text-center text-green" style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>
          Formulario de Inscripción 📝
        </h1>

        {/* Progress bar */}
        <div className="flex justify-between" style={{ marginBottom: '2rem', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '4px', backgroundColor: 'var(--color-border)', zIndex: -1, transform: 'translateY(-50%)' }}></div>
          {[1, 2, 3].map(i => (
            <div key={i} style={{ 
              width: '40px', height: '40px', borderRadius: '50%', 
              backgroundColor: step >= i ? 'var(--color-purple)' : 'var(--color-bg)',
              color: step >= i ? 'white' : 'var(--color-text-light)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 'bold', border: `2px solid ${step >= i ? 'var(--color-purple)' : 'var(--color-border)'}`
            }}>
              {i}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="card">
          {step === 1 && (
            <div className="animate-fade-in">
              <h2 className="text-purple" style={{ marginBottom: '1.5rem' }}>Datos del Estudiante y Modalidad</h2>
              
              <div className="form-group">
                <label>Nombre y Apellido del Niño(a)</label>
                <input type="text" name="nombreNino" value={formData.nombreNino} onChange={handleChange} required placeholder="Ej: Luis Pérez" />
              </div>
              
              <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
                <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
                  <label>Edad (Años)</label>
                  <input type="number" name="edad" value={formData.edad} onChange={handleChange} required min="4" max="15" placeholder="Ej: 8" />
                </div>
                
                <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
                  <label>Nivel de Educación</label>
                  <select name="nivel" value={formData.nivel} onChange={handleChange} required>
                    <option value="">Seleccione un nivel...</option>
                    <option value="Inicial">Educación Inicial</option>
                    <option value="Primaria">Primaria (1ro a 6to grado)</option>
                    <option value="Secundaria">Secundaria / Liceo</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end mt-8">
                <button type="button" className="btn btn-primary" onClick={() => {
                  if (!formData.nombreNino || !formData.edad || !formData.nivel) {
                    alert('Por favor, completa todos los campos (Nombre, Edad y Nivel) para continuar.');
                  } else {
                    handleNext();
                  }
                }}>
                  Siguiente ➡️
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in">
              <h2 className="text-purple" style={{ marginBottom: '1.5rem' }}>Horario y Datos del Representante</h2>
              
              <div className="form-group">
                <label>Selección de Horario (Cupos en tiempo real)</label>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {horarios.length === 0 ? <p>Cargando horarios disponibles...</p> : horarios.map(h => (
                    <label key={h.id} style={{ 
                      border: formData.horario === h.nombre ? '2px solid var(--color-yellow)' : '1px solid var(--color-border)', 
                      padding: '1rem', borderRadius: 'var(--radius-md)', cursor: h.cupos > 0 ? 'pointer' : 'not-allowed', 
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      opacity: h.cupos === 0 ? 0.5 : 1,
                      backgroundColor: formData.horario === h.nombre ? 'rgba(244, 192, 59, 0.1)' : 'white'
                    }}>
                      <div className="flex items-center gap-4">
                        <input type="radio" name="horario_radio" value={h.nombre} checked={formData.horario === h.nombre} onChange={() => handleHorarioChange(h)} disabled={h.cupos === 0} required />
                        <div>
                          <strong>{h.nombre}</strong>
                        </div>
                      </div>
                      <div style={{ 
                        color: h.cupos === 0 ? 'red' : h.cupos <= 2 ? 'orange' : 'var(--color-green)',
                        fontWeight: 'bold', fontSize: '0.875rem',
                        backgroundColor: h.cupos === 0 ? 'rgba(255,0,0,0.1)' : h.cupos <= 2 ? 'rgba(255,165,0,0.1)' : 'rgba(41, 141, 102, 0.1)',
                        padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-pill)'
                      }}>
                        {h.cupos === 0 ? 'Agotado' : `Quedan ${h.cupos} cupos`}
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Nombre del Representante</label>
                <input type="text" name="nombreRepresentante" value={formData.nombreRepresentante} onChange={handleChange} required placeholder="Ej: Ana Gómez" />
              </div>

              <div className="form-group">
                <label>Teléfono (WhatsApp activo)</label>
                <input type="tel" name="telefono" value={formData.telefono} onChange={handleChange} required placeholder="Ej: 0412 1234567" />
              </div>

              <div className="form-group">
                <label>Correo de Google (Para acceder al Portal)</label>
                <input type="email" name="correoGoogle" value={formData.correoGoogle} onChange={handleChange} required placeholder="Ej: representante@gmail.com" />
                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-light)', marginTop: '0.4rem' }}>
                  💡 Este correo debe ser el mismo que uses para iniciar sesión en Google.
                </p>
              </div>

              <div className="flex justify-between mt-8">
                <button type="button" className="btn" onClick={handlePrev} style={{ border: '1px solid var(--color-border)' }}>⬅️ Volver</button>
                <button type="button" className="btn btn-primary" onClick={() => {
                  if (!formData.horario || !formData.nombreRepresentante || !formData.telefono || !formData.correoGoogle) {
                    alert('Por favor, completa todos los campos (Horario, Nombre, Teléfono e Email) para continuar.');
                  } else {
                    handleNext();
                  }
                }}>
                  Siguiente ➡️
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-in">
              <h2 className="text-purple" style={{ marginBottom: '1.5rem' }}>Verificación de Pago (Pago Móvil)</h2>
              <div style={{ backgroundColor: 'rgba(244, 192, 59, 0.1)', padding: '1rem', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--color-yellow)', marginBottom: '1.5rem' }}>
                <p style={{ fontSize: '0.875rem' }}><strong>💡 Instrucciones de Pago:</strong> Realiza tu transferencia o pago móvil a los datos proporcionados por WhatsApp y luego registra aquí tu confirmación para agilizar la inscripción.</p>
              </div>

              <div className="form-group">
                <label>Banco de Origen</label>
                <select name="banco" value={formData.banco} onChange={handleChange} required>
                  <option value="">Seleccione un banco...</option>
                  <option value="Banesco">Banesco</option>
                  <option value="Mercantil">Mercantil</option>
                  <option value="Provincial">BBVA Provincial</option>
                  <option value="BDV">Banco de Venezuela</option>
                  <option value="BNC">BNC</option>
                  <option value="Bancamiga">Bancamiga</option>
                  <option value="Banco Activo">Banco Activo</option>
                  <option value="Banplus">Banplus</option>
                  <option value="Banco Bicentenario">Banco Bicentenario</option>
                  <option value="Banco del Tesoro">Banco del Tesoro</option>
                  <option value="Bancaribe">Bancaribe</option>
                  <option value="Banco Exterior">Banco Exterior</option>
                  <option value="100% Banco">100% Banco</option>
                  <option value="Banco Plaza">Banco Plaza</option>
                </select>
              </div>

              <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
                <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
                  <label>Últimos 4 o 6 dgts Referencia</label>
                  <input type="text" name="referencia" value={formData.referencia} onChange={handleChange} required placeholder="Ej: 1542" />
                </div>
                
                <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
                  <label>Fecha de la Transferencia</label>
                  <input type="date" name="fechaPago" value={formData.fechaPago} onChange={handleChange} required />
                </div>
              </div>

              <div className="form-group">
                <label>Monto Pagado (Bs)</label>
                <input type="number" name="monto" value={formData.monto} onChange={handleChange} required placeholder="Ej: 500" />
              </div>

              <div className="flex justify-between mt-8">
                <button type="button" className="btn" onClick={handlePrev} style={{ border: '1px solid var(--color-border)', opacity: isSubmitting ? 0.5 : 1 }} disabled={isSubmitting}>⬅️ Volver</button>
                <button type="submit" className="btn btn-secondary" disabled={isSubmitting}>
                  {isSubmitting ? 'Procesando...' : 'Finalizar Inscripción ✅'}
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="animate-fade-in text-center py-8">
              <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>🎉</div>
              <h2 className="text-green" style={{ marginBottom: '1rem', fontSize: '2rem' }}>¡Inscripción Exitosa!</h2>
              <p style={{ fontSize: '1.25rem', color: 'var(--color-text-light)', marginBottom: '2rem' }}>
                Hemos recibido los datos de <strong>{formData.nombreNino}</strong> en nuestro sistema de forma segura.
              </p>
              <div className="glass-panel" style={{ backgroundColor: 'rgba(41, 141, 102, 0.1)', border: '1px solid var(--color-green-light)', padding: '1.5rem', marginBottom: '2rem' }}>
                <p>Karelis revisará la información en breve y te contactará por WhatsApp (al {formData.telefono}) para darte la bienvenida al grupo.</p>
              </div>
              <div className="flex gap-4 justify-center">
                <a href="/" className="btn" style={{ border: '1px solid var(--color-border)' }}>Volver al Inicio</a>
                <a href="/portal-padres" className="btn btn-primary">Ir al Portal de Padres</a>
              </div>
            </div>
          )}
        </form>
      </div>
      <style>{`
        .animate-fade-in { animation: fadeIn 0.3s ease-in-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

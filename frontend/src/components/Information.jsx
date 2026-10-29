import React from 'react'

export default function Information() {
  return (
    <div id="information" className="bg-white p-5 h-150 mt-25">
      <div className="text-left mb-12">
        <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">
          Soporte y apoyo en todos los modulos contratados.
        </h2>
        <p className="mt-4 text-base md:text-lg text-slate-600 max-w-3xl leading-relaxed">
          Desde la primera solicitud hasta el análisis de resultados, soluciones óptimas y precisas ante cualquier situación.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
    
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="text-teal-600 mb-6">
         
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-3">Centralización de solicitudes</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Recibe, asigna y prioriza tickets desde una única bandeja compartida.
          </p>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="text-teal-600 mb-6">
            
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-3">Alto compromiso</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Seguimientos y alertas para que ningún cliente quede esperando.
          </p>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="text-teal-600 mb-6">
           
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-3">Recolección de datos</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Convierte satisfacción, volumen y tiempos de respuesta en decisiones concretas.
          </p>
        </div>

      </div>
    </div>
  )
}
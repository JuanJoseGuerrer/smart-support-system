import React from 'react'

export default function Banner() {
  return (
    <div className="bg-linear-to-l from-[#077894] to-navy p-5 h-150 text-white">
        <div>
          <div className="mt-7">
              <h1 className="bg-[#357686] p-2 rounded-xl inline">Plataforma de soporte y éxito del cliente</h1>
          </div>
          <div className="mt-10">
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight max-w-3xl">
                El soporte que convierte cada ticket en confianza.
              </h1>
              <p className="mt-7 text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Atención y soporte al cliente por tickets, solicita el tuyo y recibe soporte de manera rápida y eficiente.
              </p>
          </div>
          <div className="mt-10 flex bg-[#357686] p-3 rounded-xl w-fit cursor-pointer hover:bg-[#077894] hover:shadow-md">
            <a href="#"><h1>Solicita tu ticket</h1></a>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6 ml-1">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25 21 12m0 0-3.75 3.75M21 12H3" />
            </svg>
          </div>
        </div>
    </div>
  )
}
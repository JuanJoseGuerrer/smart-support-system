import React from 'react'

export default function TicketInfo() {
  return (
    <div id="ticket" className="bg-linear-to-l from-[#077894] to-navy p-5 h-150">
        <div className="text-center my-10 text-white">
            <h1 className="text-3xl md:text-4xl font-extrabold">
                Solicita tickets para tus módulos
            </h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className=" bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <h3 className="text-xl font-bold text-slate-900 mb-3">Soporte continuo</h3>
                <img className="size-50" src="https://cdn-icons-png.magnific.com/256/17474/17474653.png?semt=ais_white_label" alt="support" />
                <p className="text-slate-600 text-md leading-relaxed">
                    Solicita tu ticket y recibe apoyo continuo
                    por parte de un ingeniero de soporte para 
                    solucionar cualquier inconveniente
                </p>
            </div>
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <h3 className="text-xl font-bold text-slate-900 mb-3">Soporte continuo</h3>
                <img className="size-50" src="https://cdn-icons-png.magnific.com/256/9206/9206373.png?semt=ais_white_label" alt="support" />
                <p className="text-slate-600 text-md leading-relaxed">
                    Solicita tu ticket y recibe apoyo continuo
                    por parte de un ingeniero de soporte para 
                    solucionar cualquier inconveniente
                </p>
            </div>
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <h3 className="text-xl font-bold text-slate-900 mb-3">Base de conocimientos</h3>
                <img className="size-50" src="https://cdn-icons-png.flaticon.com/512/2250/2250165.png" alt="server" />
                <p className="text-slate-600 text-md leading-relaxed">
                    Ten acceso a nuestra base de conocimientos y 
                    a cientos de soluciones a problemas comunes
                </p>
            </div>
        </div>
    </div>
  )
}
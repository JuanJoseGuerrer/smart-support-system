import React from 'react'

export default function Footer() {
  return (
    <footer id="footer" className="bg-slate-900 text-slate-400 py-12 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        
        <div className="md:col-span-1">
          <div className="flex items-center gap-3 mb-4">
            <span className="font-bold text-xl text-white">Support</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Plataforma de soporte y éxito del cliente que convierte cada ticket en confianza.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Info</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#como-funciona" className="hover:text-white transition-colors">Cómo funciona</a></li>
            <li><a href="#roles" className="hover:text-white transition-colors">Roles</a></li>
            <li><a href="#funciones" className="hover:text-white transition-colors">Funciones</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Extensiones</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#acerca" className="hover:text-white transition-colors">Acerca de</a></li>
            <li><a href="#blog" className="hover:text-white transition-colors">Blog</a></li>
            <li><a href="#contacto" className="hover:text-white transition-colors">Contacto</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Legal</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#privacidad" className="hover:text-white transition-colors">Política de Privacidad</a></li>
            <li><a href="#terminos" className="hover:text-white transition-colors">Términos de Servicio</a></li>
          </ul>
        </div>

      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500">
        <p>&copy; {new Date().getFullYear()} Todos los derechos reservados.</p>
        <div className="flex gap-6 mt-4 md:mt-0">
          <a href="#linkedin" className="hover:text-white transition-colors">LinkedIn</a>
          <a href="#github" className="hover:text-white transition-colors">GitHub</a>
        </div>
      </div>
    </footer>
  )
}
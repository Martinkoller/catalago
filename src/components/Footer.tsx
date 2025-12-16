/* Footer Component */

import { Link } from 'react-router-dom'
import {
  Facebook,
  Instagram,
  Twitter,
  Mail,
  MapPin,
  Phone,
  MessageSquare,
  Link as LinkIcon,
} from 'lucide-react'
import { useCompanySettings } from '@/hooks/use-company-settings'

export default function Footer() {
  const currentYear = new Date().getFullYear()
  const { settings } = useCompanySettings()

  return (
    <footer className="bg-white border-t border-border mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="md:col-span-1">
            <h3 className="font-bold text-xl mb-4 text-foreground flex items-center gap-2">
              {settings.logo ? (
                <img
                  src={settings.logo}
                  alt={settings.name}
                  className="h-8 object-contain"
                />
              ) : (
                <>
                  {settings.name.split(' ')[0]}
                  <span className="text-primary">
                    {settings.name.split(' ').slice(1).join(' ')}
                  </span>
                </>
              )}
            </h3>
            <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
              {settings.legalName && (
                <span className="block mb-2 text-xs font-semibold">
                  {settings.legalName}
                </span>
              )}
              Sua loja de confiança para encontrar os melhores produtos com a
              qualidade que você merece. Explore nosso catálogo completo.
            </p>
            <div className="flex gap-4">
              {settings.socialMedia.length > 0 ? (
                settings.socialMedia.map((social, idx) => (
                  <a
                    key={idx}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary transition-colors"
                    title={social.platform}
                  >
                    {social.platform.toLowerCase().includes('facebook') ? (
                      <Facebook className="h-5 w-5" />
                    ) : social.platform.toLowerCase().includes('instagram') ? (
                      <Instagram className="h-5 w-5" />
                    ) : social.platform.toLowerCase().includes('twitter') ||
                      social.platform.toLowerCase().includes('x') ? (
                      <Twitter className="h-5 w-5" />
                    ) : (
                      <LinkIcon className="h-5 w-5" />
                    )}
                  </a>
                ))
              ) : (
                <>
                  <a
                    href="#"
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Facebook className="h-5 w-5" />
                  </a>
                  <a
                    href="#"
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Instagram className="h-5 w-5" />
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-1">
            <h4 className="font-semibold text-foreground mb-4">
              Links Rápidos
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Início
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Sobre Nós
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Contato
                </Link>
              </li>
              <li>
                <Link
                  to="/favorites"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Favoritos
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="md:col-span-1">
            <h4 className="font-semibold text-foreground mb-4">Categorias</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/?category=Eletrônicos"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Eletrônicos
                </Link>
              </li>
              <li>
                <Link
                  to="/?category=Móveis"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Móveis
                </Link>
              </li>
              <li>
                <Link
                  to="/?category=Decoração"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Decoração
                </Link>
              </li>
              <li>
                <Link
                  to="/?category=Vestuário"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Vestuário
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-1">
            <h4 className="font-semibold text-foreground mb-4">Contato</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary shrink-0" />
                <span className="text-muted-foreground">
                  {settings.address}
                </span>
              </li>
              {settings.phone && (
                <li className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-primary shrink-0" />
                  <span className="text-muted-foreground">
                    {settings.phone}
                  </span>
                </li>
              )}
              {settings.whatsapp && (
                <li className="flex items-center gap-3">
                  <MessageSquare className="h-5 w-5 text-primary shrink-0" />
                  <span className="text-muted-foreground">
                    {settings.whatsapp}
                  </span>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-primary shrink-0" />
                  <span className="text-muted-foreground">
                    {settings.email}
                  </span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
          <p>
            &copy; {currentYear} {settings.name}. Todos os direitos reservados.
            {settings.cnpj && (
              <span className="block md:inline md:ml-2">
                CNPJ: {settings.cnpj}
              </span>
            )}
          </p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground">
              Política de Privacidade
            </a>
            <a href="#" className="hover:text-foreground">
              Termos de Uso
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

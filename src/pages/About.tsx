/* About Us Page */

import { CheckCircle2 } from 'lucide-react'
import { useCompanySettings } from '@/hooks/use-company-settings'

export default function About() {
  const { settings } = useCompanySettings()

  return (
    <div className="min-h-screen animate-fade-in">
      {/* Hero Header */}
      {settings.aboutUs && (
        <div className="bg-primary text-primary-foreground py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Sobre Nós</h1>
            <p className="text-xl opacity-90 max-w-2xl mx-auto whitespace-pre-line">
              {settings.aboutUs}
            </p>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-16">
        {/* Story Section */}
        {settings.history && (
          <div className="flex flex-col md:flex-row items-center gap-12 mb-20">
            <div className="w-full md:w-1/2">
              <img
                src="https://img.usecurling.com/p/600/400?q=modern%20office%20team&dpr=2"
                alt="Nossa Equipe"
                className="rounded-xl shadow-lg w-full h-auto object-cover"
              />
            </div>
            <div className="w-full md:w-1/2 space-y-6">
              <h2 className="text-3xl font-bold text-foreground">
                Nossa História
              </h2>
              <div className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {settings.history}
              </div>
            </div>
          </div>
        )}

        {/* Mission & Values */}
        {(settings.mission || settings.vision || settings.values) && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
            {settings.mission && (
              <div className="bg-secondary/10 p-8 rounded-xl border border-transparent hover:border-primary/20 transition-all">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="bg-primary/10 p-2 rounded-lg text-primary">
                    🚀
                  </span>{' '}
                  Missão
                </h3>
                <p className="text-muted-foreground whitespace-pre-line">
                  {settings.mission}
                </p>
              </div>
            )}

            {settings.vision && (
              <div className="bg-secondary/10 p-8 rounded-xl border border-transparent hover:border-primary/20 transition-all">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="bg-primary/10 p-2 rounded-lg text-primary">
                    👁️
                  </span>{' '}
                  Visão
                </h3>
                <p className="text-muted-foreground whitespace-pre-line">
                  {settings.vision}
                </p>
              </div>
            )}

            {settings.values && (
              <div className="bg-secondary/10 p-8 rounded-xl border border-transparent hover:border-primary/20 transition-all">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="bg-primary/10 p-2 rounded-lg text-primary">
                    💎
                  </span>{' '}
                  Valores
                </h3>
                <ul className="space-y-2 text-muted-foreground">
                  {settings.values.split('\n').map(
                    (value, index) =>
                      value.trim() && (
                        <li key={index} className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />{' '}
                          {value}
                        </li>
                      ),
                  )}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

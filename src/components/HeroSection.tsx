/* Hero Section Component - Carousel */

import { useRef, useMemo } from 'react'
import { Link } from 'react-router-dom'
import Autoplay from 'embla-carousel-autoplay'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { Button } from '@/components/ui/button'
import { useBanners } from '@/hooks/use-banners'

const DEFAULT_SLIDES = [
  {
    id: 'default-1',
    title: 'Nova Coleção 2024',
    description:
      'Descubra as tendências que vão transformar seu estilo e sua casa.',
    image:
      'https://img.usecurling.com/p/1200/400?q=modern%20living%20room%20banner&dpr=2',
    cta: 'Ver Coleção',
    link: '/?category=Móveis',
  },
  {
    id: 'default-2',
    title: 'Tecnologia de Ponta',
    description: 'Os gadgets mais desejados do momento com preços imperdíveis.',
    image:
      'https://img.usecurling.com/p/1200/400?q=tech%20gadgets%20banner&dpr=2',
    cta: 'Comprar Agora',
    link: '/?category=Eletrônicos',
  },
  {
    id: 'default-3',
    title: 'Esportes e Aventura',
    description: 'Equipamentos de alta performance para superar seus limites.',
    image:
      'https://img.usecurling.com/p/1200/400?q=sports%20action%20banner&dpr=2',
    cta: 'Explorar',
    link: '/?category=Esportes',
  },
]

export default function HeroSection() {
  const plugin = useRef(Autoplay({ delay: 5000, stopOnInteraction: true }))
  const { banners, isLoading } = useBanners()

  const slides = useMemo(() => {
    if (isLoading) return DEFAULT_SLIDES
    if (banners.length > 0) {
      return banners.map((banner) => ({
        id: banner.id,
        title: banner.title || '',
        description: banner.description || '',
        image: banner.image,
        cta: 'Saiba Mais',
        link: banner.link,
      }))
    }
    return DEFAULT_SLIDES
  }, [banners, isLoading])

  return (
    <section className="w-full bg-secondary/5 py-4 md:py-8">
      <div className="container mx-auto px-4">
        <Carousel
          plugins={[plugin.current]}
          className="w-full relative rounded-xl overflow-hidden shadow-elevation"
          onMouseEnter={plugin.current.stop}
          onMouseLeave={plugin.current.reset}
        >
          <CarouselContent>
            {slides.map((slide) => (
              <CarouselItem key={slide.id}>
                <div className="relative aspect-[21/9] md:aspect-[3/1] lg:aspect-[3/1] w-full overflow-hidden rounded-xl group">
                  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10" />
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="object-cover w-full h-full transition-transform duration-1000 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 z-20 flex flex-col justify-center px-8 md:px-16 lg:px-24 max-w-2xl">
                    {slide.title && (
                      <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 animate-fade-in-up">
                        {slide.title}
                      </h2>
                    )}
                    {slide.description && (
                      <p className="text-white/90 text-lg md:text-xl mb-8 animate-fade-in-up delay-100">
                        {slide.description}
                      </p>
                    )}
                    <div className="animate-fade-in-up delay-200">
                      <Button
                        asChild
                        size="lg"
                        className="text-base font-semibold"
                      >
                        {slide.link.startsWith('http') ? (
                          <a
                            href={slide.link}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {slide.cta}
                          </a>
                        ) : (
                          <Link to={slide.link}>{slide.cta}</Link>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-4 bg-white/20 hover:bg-white text-white border-none hidden md:flex" />
          <CarouselNext className="right-4 bg-white/20 hover:bg-white text-white border-none hidden md:flex" />
        </Carousel>
      </div>
    </section>
  )
}

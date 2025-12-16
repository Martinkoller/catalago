/* Mock Data for Products and Categories */

export interface MarketingLink {
  label: string
  url: string
}

export interface Product {
  id: string
  name: string
  price: number
  categories: string[]
  description: string
  images: string[]
  specs: Record<string, string>
  isFeatured: boolean
  stock: 'In Stock' | 'Out of Stock'
  sku: string
  stockQuantity: number
  marketingTags?: string[]
  marketingLinks?: MarketingLink[]
}

export const CATEGORIES = [
  'Todos',
  'Eletrônicos',
  'Móveis',
  'Decoração',
  'Vestuário',
  'Esportes',
  'Livros',
  'Beleza',
  'Brinquedos',
  'Automotivo',
  'Jardinagem',
]

const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Smartphone Pro X',
    price: 3499.9,
    categories: ['Eletrônicos'],
    description:
      'O Smartphone Pro X oferece desempenho inigualável com seu processador de última geração e câmera de alta resolução. Ideal para fotografia e jogos.',
    images: [
      'https://img.usecurling.com/p/600/600?q=modern%20smartphone&dpr=2',
      'https://img.usecurling.com/p/600/600?q=smartphone%20back&dpr=2',
      'https://img.usecurling.com/p/600/600?q=smartphone%20screen&dpr=2',
    ],
    specs: {
      Tela: '6.7 polegadas OLED',
      Processador: 'Octa-core 3.0GHz',
      Armazenamento: '256GB',
      Câmera: '108MP + 12MP + 12MP',
    },
    isFeatured: true,
    stock: 'In Stock',
    sku: 'EL-SM-001',
    stockQuantity: 45,
    marketingTags: ['Novo', 'Promoção', 'Tecnologia'],
    marketingLinks: [
      { label: 'Review no TechBlog', url: 'https://example.com/review' },
      { label: 'Vídeo Promocional', url: 'https://example.com/video' },
    ],
  },
  {
    id: '2',
    name: 'Sofá Conforto Premium',
    price: 2899.0,
    categories: ['Móveis', 'Decoração'],
    description:
      'Sofá de 3 lugares com design moderno e estofamento em linho de alta qualidade. Perfeito para sua sala de estar.',
    images: [
      'https://img.usecurling.com/p/600/600?q=modern%20sofa&dpr=2',
      'https://img.usecurling.com/p/600/600?q=sofa%20fabric%20texture&dpr=2',
      'https://img.usecurling.com/p/600/600?q=living%20room%20sofa&dpr=2',
    ],
    specs: {
      Dimensões: '220cm x 90cm x 85cm',
      Material: 'Madeira Maciça e Linho',
      Cor: 'Cinza Claro',
    },
    isFeatured: true,
    stock: 'In Stock',
    sku: 'MV-SF-002',
    stockQuantity: 8,
    marketingTags: ['Decoração', 'Conforto'],
  },
  {
    id: '3',
    name: 'Luminária de Mesa Industrial',
    price: 249.5,
    categories: ['Decoração'],
    description:
      'Adicione um toque industrial ao seu escritório ou quarto com esta luminária de metal fosco.',
    images: [
      'https://img.usecurling.com/p/600/600?q=industrial%20lamp&dpr=2',
      'https://img.usecurling.com/p/600/600?q=desk%20lamp&dpr=2',
    ],
    specs: {
      Altura: '45cm',
      Material: 'Metal',
      Lâmpada: 'E27 (não inclusa)',
    },
    isFeatured: false,
    stock: 'In Stock',
    sku: 'DC-LM-003',
    stockQuantity: 120,
  },
  {
    id: '4',
    name: 'Tênis de Corrida Ultra',
    price: 599.9,
    categories: ['Esportes', 'Vestuário'],
    description:
      'Leveza e amortecimento superior para suas corridas diárias. Tecnologia respirável que mantém seus pés frescos.',
    images: [
      'https://img.usecurling.com/p/600/600?q=running%20shoes&dpr=2',
      'https://img.usecurling.com/p/600/600?q=sneakers&dpr=2',
      'https://img.usecurling.com/p/600/600?q=sport%20shoes&dpr=2',
    ],
    specs: {
      Tamanho: '38-44',
      Peso: '250g',
      Material: 'Mesh Sintético',
    },
    isFeatured: true,
    stock: 'In Stock',
    sku: 'ES-TN-004',
    stockQuantity: 25,
  },
  {
    id: '5',
    name: 'Jaqueta de Couro Vintage',
    price: 899.0,
    categories: ['Vestuário'],
    description:
      'Estilo clássico e atemporal. Jaqueta de couro genuíno com acabamento vintage.',
    images: [
      'https://img.usecurling.com/p/600/600?q=leather%20jacket&dpr=2',
      'https://img.usecurling.com/p/600/600?q=jacket%20detail&dpr=2',
    ],
    specs: {
      Material: '100% Couro Bovino',
      Cor: 'Marrom Escuro',
      Tamanhos: 'P, M, G, GG',
    },
    isFeatured: false,
    stock: 'Out of Stock',
    sku: 'VT-JC-005',
    stockQuantity: 0,
  },
  {
    id: '6',
    name: 'Cadeira de Escritório Ergo',
    price: 1299.0,
    categories: ['Móveis'],
    description:
      'Ergonomia avançada para longas horas de trabalho. Ajuste de altura, inclinação e apoio lombar.',
    images: [
      'https://img.usecurling.com/p/600/600?q=ergonomic%20chair&dpr=2',
      'https://img.usecurling.com/p/600/600?q=office%20chair&dpr=2',
    ],
    specs: {
      Material: 'Tela Mesh e Alumínio',
      'Peso Máximo': '120kg',
      Garantia: '5 anos',
    },
    isFeatured: false,
    stock: 'In Stock',
    sku: 'MV-CD-006',
    stockQuantity: 15,
  },
  {
    id: '7',
    name: 'Vaso de Cerâmica Minimalista',
    price: 129.9,
    categories: ['Decoração'],
    description:
      'Design limpo e elegante para complementar qualquer ambiente moderno.',
    images: [
      'https://img.usecurling.com/p/600/600?q=ceramic%20vase&dpr=2',
      'https://img.usecurling.com/p/600/600?q=white%20vase&dpr=2',
    ],
    specs: {
      Altura: '30cm',
      Material: 'Cerâmica',
      Cor: 'Branco Fosco',
    },
    isFeatured: false,
    stock: 'In Stock',
    sku: 'DC-VS-007',
    stockQuantity: 40,
  },
  {
    id: '8',
    name: 'Fone de Ouvido Noise Cancelling',
    price: 1499.0,
    categories: ['Eletrônicos'],
    description:
      'Isolamento acústico perfeito para viagens e trabalho focado. Bateria de longa duração.',
    images: [
      'https://img.usecurling.com/p/600/600?q=headphones&dpr=2',
      'https://img.usecurling.com/p/600/600?q=black%20headphones&dpr=2',
    ],
    specs: {
      Bateria: '30 horas',
      Conexão: 'Bluetooth 5.2',
      Recursos: 'Cancelamento de Ruído Ativo',
    },
    isFeatured: true,
    stock: 'In Stock',
    sku: 'EL-FN-008',
    stockQuantity: 30,
  },
  {
    id: '9',
    name: 'Mesa de Jantar Rústica',
    price: 4500.0,
    categories: ['Móveis'],
    description:
      'Mesa espaçosa para reunir a família. Feita de madeira de demolição tratada.',
    images: [
      'https://img.usecurling.com/p/600/600?q=wooden%20dining%20table&dpr=2',
      'https://img.usecurling.com/p/600/600?q=rustic%20table&dpr=2',
    ],
    specs: {
      Dimensões: '200cm x 100cm',
      Lugares: '8 lugares',
      Madeira: 'Peroba Rosa',
    },
    isFeatured: false,
    stock: 'Out of Stock',
    sku: 'MV-MS-009',
    stockQuantity: 0,
  },
  {
    id: '10',
    name: 'Smartwatch Fitness Tracker',
    price: 799.0,
    categories: ['Eletrônicos', 'Esportes'],
    description:
      'Monitore sua saúde e atividades físicas com precisão. Resistente à água.',
    images: [
      'https://img.usecurling.com/p/600/600?q=smartwatch&dpr=2',
      'https://img.usecurling.com/p/600/600?q=fitness%20watch&dpr=2',
    ],
    specs: {
      Sensores: 'Batimento cardíaco, Oxigênio, GPS',
      Resistência: '5 ATM',
      Bateria: '7 dias',
    },
    isFeatured: false,
    stock: 'In Stock',
    sku: 'EL-SW-010',
    stockQuantity: 55,
  },
]

// Generate 500 dummy products to satisfy volume requirement
const GENERATED_PRODUCTS: Product[] = Array.from({ length: 500 }).map(
  (_, i) => {
    const id = (i + 11).toString()
    const category =
      CATEGORIES[Math.floor(Math.random() * (CATEGORIES.length - 1)) + 1]
    const price = Math.floor(Math.random() * 2000) + 50
    return {
      id,
      name: `Produto Exemplo ${id}`,
      price,
      categories: [category],
      description: `Esta é uma descrição gerada automaticamente para o Produto Exemplo ${id}. Demonstração de volume de dados.`,
      images: [
        `https://img.usecurling.com/p/600/600?q=${category.toLowerCase()}&seed=${id}`,
      ],
      specs: {
        Origem: 'Importado',
        Garantia: '3 meses',
      },
      isFeatured: Math.random() > 0.9,
      stock: Math.random() > 0.2 ? 'In Stock' : 'Out of Stock',
      sku: `GEN-${category.substring(0, 3).toUpperCase()}-${id.padStart(4, '0')}`,
      stockQuantity: Math.floor(Math.random() * 100),
      marketingTags: ['Gerado'],
    }
  },
)

export const PRODUCTS = [...INITIAL_PRODUCTS, ...GENERATED_PRODUCTS]

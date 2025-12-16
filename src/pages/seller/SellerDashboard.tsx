import { Link } from 'react-router-dom'
import {
  PlusCircle,
  UserPlus,
  ShoppingCart,
  Users,
  ClipboardList,
  Settings,
  Tags,
  Package,
  ShieldCheck,
  Building2,
  FileKey,
  Presentation,
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { useSellerAuth } from '@/hooks/use-seller-auth'
import { Badge } from '@/components/ui/badge'
import { useProducts } from '@/hooks/use-products'
import { useCategories } from '@/hooks/use-categories'

export default function SellerDashboard() {
  const { user, isAdmin } = useSellerAuth()
  const { products } = useProducts()
  const { categories } = useCategories()

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Painel Interno</h1>
          <p className="text-muted-foreground">
            Bem-vindo,{' '}
            <span className="font-semibold text-foreground">
              {user?.name || user?.email}
            </span>
          </p>
        </div>
        <div>
          {isAdmin ? (
            <Badge className="bg-purple-600 text-white text-sm px-3 py-1">
              Administrador
            </Badge>
          ) : (
            <Badge variant="secondary" className="text-sm px-3 py-1">
              Vendedor
            </Badge>
          )}
        </div>
      </div>

      {isAdmin && (
        <div className="mb-10 animate-fade-in">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-purple-600" />
            Administração
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link to="/admin/products" className="block group">
              <Card className="h-full transition-all group-hover:border-purple-500 group-hover:shadow-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-lg font-bold">Produtos</CardTitle>
                  <Package className="h-5 w-5 text-muted-foreground group-hover:text-purple-600" />
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mt-1 mb-2">
                    {products.length} produtos cadastrados.
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/admin/categories" className="block group">
              <Card className="h-full transition-all group-hover:border-purple-500 group-hover:shadow-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-lg font-bold">
                    Categorias
                  </CardTitle>
                  <Tags className="h-5 w-5 text-muted-foreground group-hover:text-purple-600" />
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mt-1 mb-2">
                    {categories.length} categorias cadastradas.
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/admin/banners" className="block group">
              <Card className="h-full transition-all group-hover:border-purple-500 group-hover:shadow-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-lg font-bold">Banners</CardTitle>
                  <Presentation className="h-5 w-5 text-muted-foreground group-hover:text-purple-600" />
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mt-1 mb-2">
                    Gerenciar destaque da home.
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/admin/user-management" className="block group">
              <Card className="h-full transition-all group-hover:border-purple-500 group-hover:shadow-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-lg font-bold">
                    Gestão de Usuários
                  </CardTitle>
                  <Users className="h-5 w-5 text-muted-foreground group-hover:text-purple-600" />
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mt-1 mb-2">
                    Criar, editar e gerenciar perfis de acesso.
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/admin/access-audit" className="block group">
              <Card className="h-full transition-all group-hover:border-purple-500 group-hover:shadow-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-lg font-bold">Auditoria</CardTitle>
                  <FileKey className="h-5 w-5 text-muted-foreground group-hover:text-purple-600" />
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mt-1 mb-2">
                    Logs de acesso e tentativas de login.
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/admin/company-settings" className="block group">
              <Card className="h-full transition-all group-hover:border-purple-500 group-hover:shadow-md bg-purple-50/50">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-lg font-bold">Empresa</CardTitle>
                  <Building2 className="h-5 w-5 text-muted-foreground group-hover:text-purple-600" />
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mt-1 mb-2">
                    Dados da empresa, contato e horários.
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/admin/catalog-settings" className="block group">
              <Card className="h-full transition-all group-hover:border-purple-500 group-hover:shadow-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-lg font-bold">
                    Configurações
                  </CardTitle>
                  <Settings className="h-5 w-5 text-muted-foreground group-hover:text-purple-600 transition-colors" />
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mt-1">
                    Opções gerais e visualização.
                  </p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-primary" />
          Operacional
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link to="/seller/create-order" className="block group">
            <Card className="h-full transition-all group-hover:border-primary group-hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-bold">Novo Pedido</CardTitle>
                <PlusCircle className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mt-1">
                  Inicie uma nova venda.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/seller/register-client" className="block group">
            <Card className="h-full transition-all group-hover:border-primary group-hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-bold">
                  Novo Cliente
                </CardTitle>
                <UserPlus className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mt-1">
                  Cadastre compradores.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/seller/orders" className="block group">
            <Card className="h-full transition-all group-hover:border-primary group-hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-bold">Histórico</CardTitle>
                <ClipboardList className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mt-1">
                  Visualize pedidos realizados.
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Eye, Trash2, Filter, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { useIntegrationLogs, ApiLog } from '@/hooks/use-integration-logs'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'

export function IntegrationLogs() {
  const { logs, clearLogs } = useIntegrationLogs()
  const [selectedLog, setSelectedLog] = useState<ApiLog | null>(null)

  // Filters
  const [statusFilter, setStatusFilter] = useState('all')
  const [methodFilter, setMethodFilter] = useState('all')
  const [search, setSearch] = useState('')

  const filteredLogs = logs
    .filter((log) => {
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'success'
            ? log.status >= 200 && log.status < 300
            : log.status >= 400

      const matchesMethod =
        methodFilter === 'all' || log.method === methodFilter
      const matchesSearch =
        log.endpoint.includes(search) ||
        (log.apiKeyId && log.apiKeyId.includes(search))

      return matchesStatus && matchesMethod && matchesSearch
    })
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    )

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Logs de Integração</CardTitle>
            <CardDescription>Histórico de operações da API.</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={clearLogs}>
            <Trash2 className="mr-2 h-4 w-4" /> Limpar Logs
          </Button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap gap-2 mt-4">
          <Input
            placeholder="Buscar endpoint..."
            className="w-[200px]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos Status</SelectItem>
              <SelectItem value="success">Sucesso</SelectItem>
              <SelectItem value="error">Erro</SelectItem>
            </SelectContent>
          </Select>
          <Select value={methodFilter} onValueChange={setMethodFilter}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Método" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos Métodos</SelectItem>
              <SelectItem value="POST">POST</SelectItem>
              <SelectItem value="PUT">PUT</SelectItem>
              <SelectItem value="GET">GET</SelectItem>
              <SelectItem value="DELETE">DELETE</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <div className="border rounded-md h-[500px] overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-background z-10">
              <TableRow>
                <TableHead>Horário</TableHead>
                <TableHead>Método</TableHead>
                <TableHead>Endpoint</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Formato</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow
                  key={log.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => setSelectedLog(log)}
                >
                  <TableCell className="whitespace-nowrap font-mono text-xs">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{log.method}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs max-w-[200px] truncate">
                    {log.endpoint}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        log.status >= 200 && log.status < 300
                          ? 'default'
                          : 'destructive'
                      }
                    >
                      {log.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">
                      {log.format}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedLog(log)
                      }}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredLogs.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center h-24 text-muted-foreground"
                  >
                    Nenhum log encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog
        open={!!selectedLog}
        onOpenChange={(open) => !open && setSelectedLog(null)}
      >
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Badge variant="outline">{selectedLog?.method}</Badge>
              {selectedLog?.endpoint}
              <Badge
                className="ml-auto"
                variant={
                  selectedLog &&
                  selectedLog.status >= 200 &&
                  selectedLog.status < 300
                    ? 'default'
                    : 'destructive'
                }
              >
                {selectedLog?.status}
              </Badge>
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-hidden flex flex-col gap-4">
            <div className="flex gap-4 text-sm text-muted-foreground border-b pb-2">
              <span>
                Time:{' '}
                {selectedLog &&
                  new Date(selectedLog.timestamp).toLocaleString()}
              </span>
              <span>Format: {selectedLog?.format}</span>
              <span>Key ID: {selectedLog?.apiKeyId || 'N/A'}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 flex-1 min-h-0">
              <div className="flex flex-col min-h-0">
                <h4 className="font-semibold mb-2 text-sm">Request Payload</h4>
                <ScrollArea className="flex-1 border rounded-md bg-muted/50 p-2">
                  <pre className="text-xs font-mono whitespace-pre-wrap break-all">
                    {selectedLog?.fullRequest || '(Empty)'}
                  </pre>
                </ScrollArea>
              </div>
              <div className="flex flex-col min-h-0">
                <h4 className="font-semibold mb-2 text-sm">Response Payload</h4>
                <ScrollArea className="flex-1 border rounded-md bg-muted/50 p-2">
                  <pre className="text-xs font-mono whitespace-pre-wrap break-all">
                    {selectedLog?.fullResponse || '(Empty)'}
                  </pre>
                </ScrollArea>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  )
}

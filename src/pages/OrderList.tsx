import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, ClipboardList, PlusCircle, Trash2 } from 'lucide-react';
import { getOrders, deleteOrder } from '@/lib/orderStorage';
import { STATUS_CONFIG, STATUS_ORDER, type OrderStatus } from '@/types/serviceOrder';
import { toast } from 'sonner';

export default function OrderList() {
  const [orders, setOrders] = useState(() => getOrders());
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'todos'>('todos');

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        !search ||
        o.numero.toLowerCase().includes(search.toLowerCase()) ||
        o.clienteNome.toLowerCase().includes(search.toLowerCase()) ||
        o.modelo.toLowerCase().includes(search.toLowerCase()) ||
        o.clienteTelefone.includes(search);
      const matchesStatus = statusFilter === 'todos' || o.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const handleDelete = (id: string, numero: string) => {
    if (!confirm(`Tem certeza que deseja excluir a O.S. ${numero}?`)) return;
    deleteOrder(id);
    setOrders(getOrders());
    toast.success(`O.S. ${numero} excluída com sucesso.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Ordens de Serviço</h1>
          <p className="text-muted-foreground text-sm mt-1">{orders.length} ordens no total</p>
        </div>
        <Link
          to="/nova-ordem"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:opacity-90 transition-opacity shadow-md"
        >
          <PlusCircle className="w-4 h-4" />
          Nova O.S.
        </Link>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-xl p-4 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar por nº, cliente, modelo ou telefone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-background border border-input rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'todos')}
            className="bg-background border border-input rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="todos">Todos os Status</option>
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>{search || statusFilter !== 'todos' ? 'Nenhuma ordem encontrada com os filtros aplicados.' : 'Nenhuma ordem de serviço criada ainda.'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nº</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Cliente</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Telefone</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Dispositivo</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Data</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => {
                  const config = STATUS_CONFIG[order.status];
                  return (
                    <tr key={order.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <Link to={`/ordens/${order.id}`} className="font-mono text-sm font-semibold text-primary hover:underline">
                          {order.numero}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground font-medium">{order.clienteNome}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground hidden md:table-cell">{order.clienteTelefone}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{order.marca} {order.modelo}</td>
                      <td className="px-6 py-4">
                        <span className={`status-badge ${config.bgColor} ${config.color}`}>{config.label}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground hidden lg:table-cell">
                        {new Date(order.dataCriacao).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(order.id, order.numero)}
                          className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

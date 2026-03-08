import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Clock,
  Wrench,
  CheckCircle2,
  PackageCheck,
  TrendingUp,
  PlusCircle,
} from 'lucide-react';
import { getOrders } from '@/lib/orderStorage';
import { STATUS_CONFIG, type OrderStatus } from '@/types/serviceOrder';

const statIcons: Record<OrderStatus, React.ElementType> = {
  recebido: Clock,
  diagnostico: ClipboardList,
  reparo: Wrench,
  pronto: CheckCircle2,
  entregue: PackageCheck,
};

export default function Dashboard() {
  const orders = useMemo(() => getOrders(), []);

  const stats = useMemo(() => {
    const counts: Record<OrderStatus, number> = {
      recebido: 0, diagnostico: 0, reparo: 0, pronto: 0, entregue: 0,
    };
    orders.forEach(o => counts[o.status]++);
    return counts;
  }, [orders]);

  const recentOrders = orders.slice(0, 5);

  const totalAtivos = stats.recebido + stats.diagnostico + stats.reparo + stats.pronto;

  return (
    <div className="space-y-8">
      {/* Quick action */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Visão geral das ordens de serviço
          </p>
        </div>
        <Link
          to="/nova-ordem"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:opacity-90 transition-opacity shadow-md"
        >
          <PlusCircle className="w-4 h-4" />
          Nova O.S.
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {(Object.keys(stats) as OrderStatus[]).map((status) => {
          const config = STATUS_CONFIG[status];
          const Icon = statIcons[status];
          return (
            <div key={status} className="glass-card rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className={`status-badge ${config.bgColor} ${config.color}`}>
                  {config.label}
                </span>
              </div>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-foreground">{stats[status]}</span>
                <Icon className="w-5 h-5 text-muted-foreground mb-1" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary card */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-3 mb-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-foreground">Resumo</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-4">
          <div>
            <p className="text-sm text-muted-foreground">Total de O.S.</p>
            <p className="text-2xl font-bold text-foreground">{orders.length}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Em Andamento</p>
            <p className="text-2xl font-bold text-primary">{totalAtivos}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Finalizadas</p>
            <p className="text-2xl font-bold text-success">{stats.entregue}</p>
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold text-foreground">Ordens Recentes</h3>
          <Link to="/ordens" className="text-sm text-primary hover:underline font-medium">
            Ver todas →
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Nenhuma ordem de serviço criada ainda.</p>
            <Link to="/nova-ordem" className="text-primary hover:underline text-sm mt-2 inline-block">
              Criar primeira O.S.
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nº</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Cliente</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Dispositivo</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Data</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => {
                  const config = STATUS_CONFIG[order.status];
                  return (
                    <tr key={order.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <Link to={`/ordens/${order.id}`} className="font-mono text-sm font-semibold text-primary hover:underline">
                          {order.numero}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">{order.clienteNome}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{order.marca} {order.modelo}</td>
                      <td className="px-6 py-4">
                        <span className={`status-badge ${config.bgColor} ${config.color}`}>
                          {config.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {new Date(order.dataCriacao).toLocaleDateString('pt-BR')}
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

import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Smartphone,
  FileText,
  DollarSign,
  Save,
  Trash2,
  Printer,
} from 'lucide-react';
import { getOrderById, updateOrder, deleteOrder } from '@/lib/orderStorage';
import { STATUS_CONFIG, STATUS_ORDER, type OrderStatus } from '@/types/serviceOrder';
import { toast } from 'sonner';

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState(() => getOrderById(id!));

  const [editFields, setEditFields] = useState({
    diagnostico: order?.diagnostico || '',
    servicos: order?.servicos || '',
    valorOrcamento: order?.valorOrcamento?.toString() || '',
    valorFinal: order?.valorFinal?.toString() || '',
    observacoes: order?.observacoes || '',
  });

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-muted-foreground">
        <p className="text-lg mb-4">Ordem de serviço não encontrada.</p>
        <Link to="/ordens" className="text-primary hover:underline">← Voltar</Link>
      </div>
    );
  }

  const config = STATUS_CONFIG[order.status];
  const currentIndex = STATUS_ORDER.indexOf(order.status);

  const handleStatusChange = (newStatus: OrderStatus) => {
    const updated = updateOrder(order.id, { status: newStatus });
    if (updated) {
      setOrder(updated);
      toast.success(`Status alterado para "${STATUS_CONFIG[newStatus].label}".`);
    }
  };

  const handleSave = () => {
    const updated = updateOrder(order.id, {
      diagnostico: editFields.diagnostico,
      servicos: editFields.servicos,
      valorOrcamento: editFields.valorOrcamento ? parseFloat(editFields.valorOrcamento) : undefined,
      valorFinal: editFields.valorFinal ? parseFloat(editFields.valorFinal) : undefined,
      observacoes: editFields.observacoes,
    });
    if (updated) {
      setOrder(updated);
      toast.success('Ordem atualizada com sucesso!');
    }
  };

  const handleDelete = () => {
    if (!confirm(`Tem certeza que deseja excluir a O.S. ${order.numero}?`)) return;
    deleteOrder(order.id);
    toast.success('Ordem excluída.');
    navigate('/ordens');
  };

  const handlePrint = () => {
    window.print();
  };

  const inputClass =
    'w-full px-4 py-2.5 bg-background border border-input rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring';
  const labelClass = 'block text-sm font-medium text-foreground mb-1.5';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Link to="/ordens" className="p-2 rounded-lg hover:bg-muted text-muted-foreground">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
              <span className="font-mono">{order.numero}</span>
              <span className={`status-badge ${config.bgColor} ${config.color}`}>
                {config.label}
              </span>
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              Criada em {new Date(order.dataCriacao).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={handlePrint} className="p-2.5 rounded-lg border border-border hover:bg-muted text-muted-foreground transition-colors" title="Imprimir">
            <Printer className="w-4 h-4" />
          </button>
          <button onClick={handleDelete} className="p-2.5 rounded-lg border border-border hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-colors" title="Excluir">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Status timeline */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="font-semibold text-foreground mb-4">Progresso</h3>
        <div className="flex items-center gap-1">
          {STATUS_ORDER.map((s, i) => {
            const sConfig = STATUS_CONFIG[s];
            const isActive = i <= currentIndex;
            const isCurrent = s === order.status;
            return (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                className={`flex-1 py-2.5 text-xs font-semibold text-center rounded-lg transition-all ${
                  isCurrent
                    ? `${sConfig.bgColor} ${sConfig.color} shadow-md scale-105`
                    : isActive
                    ? `${sConfig.bgColor}/30 text-foreground`
                    : 'bg-muted text-muted-foreground'
                } hover:scale-105`}
              >
                {sConfig.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Client info */}
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center gap-2 text-primary mb-4">
            <User className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Cliente</h3>
          </div>
          <div className="space-y-3 text-sm">
            <div>
              <span className="text-muted-foreground">Nome:</span>
              <p className="text-foreground font-medium">{order.clienteNome}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Telefone:</span>
              <p className="text-foreground font-medium">{order.clienteTelefone}</p>
            </div>
          </div>
        </div>

        {/* Device info */}
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center gap-2 text-primary mb-4">
            <Smartphone className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Dispositivo</h3>
          </div>
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-muted-foreground">Tipo:</span>
                <p className="text-foreground font-medium">{order.dispositivo}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Marca:</span>
                <p className="text-foreground font-medium">{order.marca}</p>
              </div>
            </div>
            <div>
              <span className="text-muted-foreground">Modelo:</span>
              <p className="text-foreground font-medium">{order.modelo}</p>
            </div>
            {order.imei && (
              <div>
                <span className="text-muted-foreground">IMEI:</span>
                <p className="text-foreground font-mono text-xs">{order.imei}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Problem */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-2 text-primary mb-4">
          <FileText className="w-5 h-5" />
          <h3 className="font-semibold text-foreground">Problema Relatado</h3>
        </div>
        <p className="text-sm text-foreground bg-muted/50 p-4 rounded-lg">{order.problemaDescrito}</p>
      </div>

      {/* Editable fields */}
      <div className="glass-card rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-primary mb-2">
          <DollarSign className="w-5 h-5" />
          <h3 className="font-semibold text-foreground">Diagnóstico e Valores</h3>
        </div>
        <div>
          <label className={labelClass}>Diagnóstico Técnico</label>
          <textarea
            className={`${inputClass} min-h-[80px] resize-y`}
            placeholder="Descreva o diagnóstico..."
            value={editFields.diagnostico}
            onChange={(e) => setEditFields(p => ({ ...p, diagnostico: e.target.value }))}
          />
        </div>
        <div>
          <label className={labelClass}>Serviços Realizados</label>
          <textarea
            className={`${inputClass} min-h-[80px] resize-y`}
            placeholder="Liste os serviços realizados..."
            value={editFields.servicos}
            onChange={(e) => setEditFields(p => ({ ...p, servicos: e.target.value }))}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Valor do Orçamento (R$)</label>
            <input
              type="number"
              step="0.01"
              className={inputClass}
              placeholder="0,00"
              value={editFields.valorOrcamento}
              onChange={(e) => setEditFields(p => ({ ...p, valorOrcamento: e.target.value }))}
            />
          </div>
          <div>
            <label className={labelClass}>Valor Final (R$)</label>
            <input
              type="number"
              step="0.01"
              className={inputClass}
              placeholder="0,00"
              value={editFields.valorFinal}
              onChange={(e) => setEditFields(p => ({ ...p, valorFinal: e.target.value }))}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Observações</label>
          <textarea
            className={`${inputClass} min-h-[60px] resize-y`}
            placeholder="Observações internas..."
            value={editFields.observacoes}
            onChange={(e) => setEditFields(p => ({ ...p, observacoes: e.target.value }))}
          />
        </div>
        <button
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity shadow-md"
        >
          <Save className="w-4 h-4" />
          Salvar Alterações
        </button>
      </div>
    </div>
  );
}

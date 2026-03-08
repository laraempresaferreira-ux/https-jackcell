import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, User, Smartphone, FileText, DollarSign, Save, Trash2, Printer, Wrench, Package, Plus, Shield,
} from 'lucide-react';
import { getOrderById, updateOrder, deleteOrder } from '@/lib/orderStorage';
import { STATUS_CONFIG, STATUS_ORDER, EMPRESA, type OrderStatus, type Peca } from '@/types/serviceOrder';
import { toast } from 'sonner';
import logo from '@/assets/jackcell-logo.png';

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState(() => getOrderById(id!));

  const [editFields, setEditFields] = useState({
    diagnostico: order?.diagnostico || '',
    servicos: order?.servicos || '',
    valorMaoDeObra: order?.valorMaoDeObra?.toString() || '',
    garantia: order?.garantia || '90 dias',
    observacoes: order?.observacoes || '',
  });

  const [pecas, setPecas] = useState<Peca[]>(order?.pecas || []);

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

  const totalPecas = pecas.reduce((sum, p) => sum + p.quantidade * p.valorUnitario, 0);
  const maoDeObra = parseFloat(editFields.valorMaoDeObra) || 0;
  const valorTotal = totalPecas + maoDeObra;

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
      valorMaoDeObra: maoDeObra || undefined,
      valorTotal: valorTotal || undefined,
      pecas: pecas.length > 0 ? pecas : undefined,
      garantia: editFields.garantia,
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

  const handlePrint = () => window.print();

  const addPeca = () => setPecas([...pecas, { nome: '', quantidade: 1, valorUnitario: 0 }]);
  const updatePeca = (index: number, field: keyof Peca, value: string | number) => {
    setPecas(prev => prev.map((p, i) => i === index ? { ...p, [field]: value } : p));
  };
  const removePeca = (index: number) => setPecas(prev => prev.filter((_, i) => i !== index));

  const inputClass = 'w-full px-4 py-2.5 bg-background border border-input rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring';
  const labelClass = 'block text-sm font-medium text-foreground mb-1.5';

  const InfoRow = ({ label, value }: { label: string; value?: string }) => value ? (
    <div>
      <span className="text-muted-foreground text-xs">{label}</span>
      <p className="text-foreground text-sm font-medium">{value}</p>
    </div>
  ) : null;

  return (
    <>
      {/* Screen view (hidden on print) */}
      <div className="max-w-4xl mx-auto space-y-6 print:hidden">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <Link to="/ordens" className="p-2 rounded-lg hover:bg-muted text-muted-foreground">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
                <span className="font-mono">{order.numero}</span>
                <span className={`status-badge ${config.bgColor} ${config.color}`}>{config.label}</span>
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
                <button key={s} onClick={() => handleStatusChange(s)}
                  className={`flex-1 py-2.5 text-xs font-semibold text-center rounded-lg transition-all ${
                    isCurrent ? `${sConfig.bgColor} ${sConfig.color} shadow-md scale-105`
                    : isActive ? `${sConfig.bgColor}/30 text-foreground`
                    : 'bg-muted text-muted-foreground'
                  } hover:scale-105`}>
                  {sConfig.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Client & Device info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card rounded-xl p-6">
            <div className="flex items-center gap-2 text-primary mb-4">
              <User className="w-5 h-5" />
              <h3 className="font-semibold text-foreground">Cliente</h3>
            </div>
            <div className="space-y-2">
              <InfoRow label="Nome" value={order.clienteNome} />
              <InfoRow label="CPF/CNPJ" value={order.clienteCpfCnpj} />
              <InfoRow label="Telefone" value={order.clienteTelefone} />
              <InfoRow label="E-mail" value={order.clienteEmail} />
              <InfoRow label="Endereço" value={order.clienteEndereco} />
            </div>
          </div>

          <div className="glass-card rounded-xl p-6">
            <div className="flex items-center gap-2 text-primary mb-4">
              <Smartphone className="w-5 h-5" />
              <h3 className="font-semibold text-foreground">Equipamento</h3>
            </div>
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <InfoRow label="Tipo" value={order.dispositivo} />
                <InfoRow label="Marca" value={order.marca} />
              </div>
              <InfoRow label="Modelo" value={order.modelo} />
              <InfoRow label="Nº Série" value={order.numeroSerie} />
              <InfoRow label="IMEI" value={order.imei} />
              <InfoRow label="Acessórios" value={order.acessorios} />
              <InfoRow label="Estado Físico" value={order.estadoFisico} />
            </div>
          </div>
        </div>

        {/* Problem */}
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center gap-2 text-primary mb-4">
            <FileText className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Problema Relatado</h3>
          </div>
          <p className="text-sm text-foreground bg-muted/50 p-4 rounded-lg whitespace-pre-wrap">{order.problemaDescrito}</p>
        </div>

        {/* Editable: Diagnóstico & Serviços */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Wrench className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Diagnóstico e Serviços</h3>
          </div>
          <div>
            <label className={labelClass}>Diagnóstico Técnico</label>
            <textarea className={`${inputClass} min-h-[80px] resize-y`} placeholder="Descreva o diagnóstico..."
              value={editFields.diagnostico} onChange={(e) => setEditFields(p => ({ ...p, diagnostico: e.target.value }))} />
          </div>
          <div>
            <label className={labelClass}>Serviços a Serem Realizados</label>
            <textarea className={`${inputClass} min-h-[80px] resize-y`} placeholder="Liste os serviços..."
              value={editFields.servicos} onChange={(e) => setEditFields(p => ({ ...p, servicos: e.target.value }))} />
          </div>
        </div>

        {/* Peças */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-primary">
              <Package className="w-5 h-5" />
              <h3 className="font-semibold text-foreground">Peças / Materiais</h3>
            </div>
            <button type="button" onClick={addPeca} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors">
              <Plus className="w-3.5 h-3.5" /> Adicionar
            </button>
          </div>
          {pecas.length > 0 && (
            <div className="space-y-3">
              <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">
                <span className="col-span-5">Peça</span>
                <span className="col-span-2">Qtd</span>
                <span className="col-span-2">Unit.</span>
                <span className="col-span-2">Total</span>
                <span className="col-span-1"></span>
              </div>
              {pecas.map((peca, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center">
                  <input className={`${inputClass} col-span-5`} placeholder="Nome" value={peca.nome} onChange={(e) => updatePeca(i, 'nome', e.target.value)} />
                  <input type="number" min={1} className={`${inputClass} col-span-2`} value={peca.quantidade} onChange={(e) => updatePeca(i, 'quantidade', parseInt(e.target.value) || 1)} />
                  <input type="number" step="0.01" className={`${inputClass} col-span-2`} placeholder="0,00" value={peca.valorUnitario || ''} onChange={(e) => updatePeca(i, 'valorUnitario', parseFloat(e.target.value) || 0)} />
                  <span className="col-span-2 text-sm font-medium text-foreground px-1">R$ {(peca.quantidade * peca.valorUnitario).toFixed(2)}</span>
                  <button type="button" onClick={() => removePeca(i)} className="col-span-1 p-1.5 text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Valores */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary mb-2">
            <DollarSign className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Valores e Garantia</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Peças (R$)</label>
              <div className="px-4 py-2.5 bg-muted/50 border border-input rounded-lg text-sm text-foreground">R$ {totalPecas.toFixed(2)}</div>
            </div>
            <div>
              <label className={labelClass}>Mão de Obra (R$)</label>
              <input type="number" step="0.01" className={inputClass} placeholder="0,00" value={editFields.valorMaoDeObra}
                onChange={(e) => setEditFields(p => ({ ...p, valorMaoDeObra: e.target.value }))} />
            </div>
            <div>
              <label className={labelClass}>Valor Total (R$)</label>
              <div className="px-4 py-2.5 bg-primary/10 border border-primary/30 rounded-lg text-sm font-bold text-primary">R$ {valorTotal.toFixed(2)}</div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Garantia do Serviço</label>
              <input className={inputClass} placeholder="Ex: 90 dias" value={editFields.garantia}
                onChange={(e) => setEditFields(p => ({ ...p, garantia: e.target.value }))} />
            </div>
          </div>
        </div>

        {/* Observações */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary mb-2">
            <FileText className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Observações</h3>
          </div>
          <textarea className={`${inputClass} min-h-[60px] resize-y`} placeholder="Observações..."
            value={editFields.observacoes} onChange={(e) => setEditFields(p => ({ ...p, observacoes: e.target.value }))} />
        </div>

        <button onClick={handleSave}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity shadow-md">
          <Save className="w-4 h-4" /> Salvar Alterações
        </button>
      </div>

      {/* ============ PRINT VIEW ============ */}
      <div className="hidden print:block print-os">
        <style>{`
          @media print {
            body { background: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .print-os { font-family: 'Inter', Arial, sans-serif; color: #111; font-size: 11px; line-height: 1.4; padding: 0; }
            .print-os h2 { font-size: 13px; font-weight: 700; border-bottom: 2px solid #16a34a; padding-bottom: 4px; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
            .print-os table { width: 100%; border-collapse: collapse; }
            .print-os table th, .print-os table td { border: 1px solid #d1d5db; padding: 4px 8px; text-align: left; }
            .print-os table th { background: #f3f4f6; font-weight: 600; font-size: 10px; text-transform: uppercase; }
            .print-section { margin-bottom: 14px; }
            .sig-line { border-bottom: 1px solid #333; width: 260px; display: inline-block; margin-top: 30px; }
          }
        `}</style>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', borderBottom: '3px solid #16a34a', paddingBottom: 12, marginBottom: 16 }}>
          <img src={logo} alt="Jack Cell" style={{ width: 80, height: 80, marginRight: 16 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 22, fontWeight: 800 }}>JACK<span style={{ color: '#16a34a' }}>CELL</span></div>
            <div style={{ fontSize: 11, color: '#555' }}>{EMPRESA.subtitulo}</div>
            <div style={{ fontSize: 10, color: '#666', marginTop: 2 }}>
              {EMPRESA.endereco} | Tel: {EMPRESA.telefone} | Instagram: {EMPRESA.instagram}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>ORDEM DE SERVIÇO</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#16a34a', fontFamily: 'monospace' }}>{order.numero}</div>
            <div style={{ fontSize: 10, color: '#666' }}>Data: {new Date(order.dataCriacao).toLocaleDateString('pt-BR')}</div>
            <div style={{ fontSize: 10, fontWeight: 600 }}>Status: {config.label}</div>
          </div>
        </div>

        {/* Cliente */}
        <div className="print-section">
          <h2>Dados do Cliente</h2>
          <table>
            <tbody>
              <tr><td style={{width:'30%'}}><strong>Nome:</strong></td><td>{order.clienteNome}</td></tr>
              {order.clienteCpfCnpj && <tr><td><strong>CPF/CNPJ:</strong></td><td>{order.clienteCpfCnpj}</td></tr>}
              <tr><td><strong>Telefone:</strong></td><td>{order.clienteTelefone}</td></tr>
              {order.clienteEmail && <tr><td><strong>E-mail:</strong></td><td>{order.clienteEmail}</td></tr>}
              {order.clienteEndereco && <tr><td><strong>Endereço:</strong></td><td>{order.clienteEndereco}</td></tr>}
            </tbody>
          </table>
        </div>

        {/* Equipamento */}
        <div className="print-section">
          <h2>Dados do Equipamento</h2>
          <table>
            <tbody>
              <tr><td style={{width:'30%'}}><strong>Tipo:</strong></td><td>{order.dispositivo}</td></tr>
              <tr><td><strong>Marca / Modelo:</strong></td><td>{order.marca} {order.modelo}</td></tr>
              {order.numeroSerie && <tr><td><strong>Nº Série:</strong></td><td>{order.numeroSerie}</td></tr>}
              {order.imei && <tr><td><strong>IMEI:</strong></td><td>{order.imei}</td></tr>}
              {order.acessorios && <tr><td><strong>Acessórios:</strong></td><td>{order.acessorios}</td></tr>}
              {order.estadoFisico && <tr><td><strong>Estado Físico:</strong></td><td>{order.estadoFisico}</td></tr>}
            </tbody>
          </table>
        </div>

        {/* Problema */}
        <div className="print-section">
          <h2>Descrição do Problema</h2>
          <p style={{ padding: 6, background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 4, whiteSpace: 'pre-wrap', minHeight: 40 }}>{order.problemaDescrito}</p>
        </div>

        {/* Diagnóstico */}
        <div className="print-section">
          <h2>Diagnóstico Técnico</h2>
          <p style={{ padding: 6, background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 4, whiteSpace: 'pre-wrap', minHeight: 40 }}>{order.diagnostico || '—'}</p>
        </div>

        {/* Serviços */}
        <div className="print-section">
          <h2>Serviços a Serem Realizados</h2>
          <p style={{ padding: 6, background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 4, whiteSpace: 'pre-wrap', minHeight: 40 }}>{order.servicos || '—'}</p>
        </div>

        {/* Peças */}
        {order.pecas && order.pecas.length > 0 && (
          <div className="print-section">
            <h2>Peças / Materiais</h2>
            <table>
              <thead><tr><th>Peça</th><th>Qtd</th><th>Valor Unit.</th><th>Total</th></tr></thead>
              <tbody>
                {order.pecas.map((p, i) => (
                  <tr key={i}><td>{p.nome}</td><td>{p.quantidade}</td><td>R$ {p.valorUnitario.toFixed(2)}</td><td>R$ {(p.quantidade * p.valorUnitario).toFixed(2)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Valores */}
        <div className="print-section">
          <h2>Resumo Financeiro</h2>
          <table>
            <tbody>
              <tr><td style={{width:'50%'}}><strong>Subtotal Peças:</strong></td><td>R$ {(order.pecas?.reduce((s, p) => s + p.quantidade * p.valorUnitario, 0) || 0).toFixed(2)}</td></tr>
              <tr><td><strong>Mão de Obra:</strong></td><td>R$ {(order.valorMaoDeObra || 0).toFixed(2)}</td></tr>
              <tr style={{ fontWeight: 700, fontSize: 13 }}><td><strong>VALOR TOTAL:</strong></td><td>R$ {(order.valorTotal || 0).toFixed(2)}</td></tr>
            </tbody>
          </table>
        </div>

        {/* Prazo & Garantia */}
        <div className="print-section">
          <h2>Prazo e Garantia</h2>
          <table>
            <tbody>
              <tr><td style={{width:'50%'}}><strong>Previsão de Entrega:</strong></td><td>{order.dataPrevisao ? new Date(order.dataPrevisao + 'T00:00:00').toLocaleDateString('pt-BR') : '—'}</td></tr>
              <tr><td><strong>Garantia:</strong></td><td>{order.garantia || '90 dias'}</td></tr>
            </tbody>
          </table>
        </div>

        {/* Observações */}
        {order.observacoes && (
          <div className="print-section">
            <h2>Observações</h2>
            <p style={{ padding: 6, background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 4, whiteSpace: 'pre-wrap' }}>{order.observacoes}</p>
          </div>
        )}

        {/* Termos */}
        <div className="print-section" style={{ marginTop: 16 }}>
          <h2>Termos e Condições</h2>
          <p style={{ fontSize: 9, color: '#555', lineHeight: 1.5 }}>{EMPRESA.termos}</p>
        </div>

        {/* Assinaturas */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 40, paddingTop: 10 }}>
          <div style={{ textAlign: 'center' }}>
            <span className="sig-line">&nbsp;</span>
            <p style={{ fontSize: 10, marginTop: 4 }}>Assinatura do Cliente</p>
            <p style={{ fontSize: 9, color: '#888' }}>Data: ____/____/________</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <span className="sig-line">&nbsp;</span>
            <p style={{ fontSize: 10, marginTop: 4 }}>Assinatura do Técnico / Responsável</p>
            <p style={{ fontSize: 9, color: '#888' }}>Data: ____/____/________</p>
          </div>
        </div>
      </div>
    </>
  );
}

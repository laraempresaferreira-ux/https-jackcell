import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, User, Smartphone, FileText, Wrench, Package, Plus, Trash2 } from 'lucide-react';
import { createOrder } from '@/lib/orderStorage';
import { Peca } from '@/types/serviceOrder';
import { toast } from 'sonner';

export default function NewOrder() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    clienteNome: '',
    clienteCpfCnpj: '',
    clienteTelefone: '',
    clienteEmail: '',
    clienteEndereco: '',
    dispositivo: 'Smartphone',
    marca: '',
    modelo: '',
    numeroSerie: '',
    imei: '',
    acessorios: '',
    estadoFisico: '',
    problemaDescrito: '',
    dataPrevisao: '',
    garantia: '90 dias',
    observacoes: '',
    valorMaoDeObra: '',
  });

  const [pecas, setPecas] = useState<Peca[]>([]);

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const addPeca = () => {
    setPecas([...pecas, { nome: '', quantidade: 1, valorUnitario: 0 }]);
  };

  const updatePeca = (index: number, field: keyof Peca, value: string | number) => {
    setPecas(prev => prev.map((p, i) => i === index ? { ...p, [field]: value } : p));
  };

  const removePeca = (index: number) => {
    setPecas(prev => prev.filter((_, i) => i !== index));
  };

  const totalPecas = pecas.reduce((sum, p) => sum + p.quantidade * p.valorUnitario, 0);
  const maoDeObra = parseFloat(form.valorMaoDeObra) || 0;
  const valorTotal = totalPecas + maoDeObra;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clienteNome.trim() || !form.clienteTelefone.trim() || !form.marca.trim() || !form.modelo.trim() || !form.problemaDescrito.trim()) {
      toast.error('Preencha todos os campos obrigatórios.');
      return;
    }
    const order = createOrder({
      ...form,
      pecas: pecas.length > 0 ? pecas : undefined,
      valorMaoDeObra: maoDeObra || undefined,
      valorTotal: valorTotal || undefined,
    });
    toast.success(`O.S. ${order.numero} criada com sucesso!`);
    navigate(`/ordens/${order.id}`);
  };

  const inputClass =
    'w-full px-4 py-2.5 bg-background border border-input rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow';
  const labelClass = 'block text-sm font-medium text-foreground mb-1.5';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Nova Ordem de Serviço</h1>
        <p className="text-muted-foreground text-sm mt-1">Preencha os dados para criar uma nova O.S.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 3. Dados do Cliente */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary mb-2">
            <User className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Dados do Cliente</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nome Completo *</label>
              <input className={inputClass} placeholder="Nome completo" value={form.clienteNome} onChange={(e) => update('clienteNome', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>CPF ou CNPJ</label>
              <input className={inputClass} placeholder="000.000.000-00" value={form.clienteCpfCnpj} onChange={(e) => update('clienteCpfCnpj', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Telefone *</label>
              <input className={inputClass} placeholder="(00) 00000-0000" value={form.clienteTelefone} onChange={(e) => update('clienteTelefone', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>E-mail</label>
              <input type="email" className={inputClass} placeholder="email@exemplo.com" value={form.clienteEmail} onChange={(e) => update('clienteEmail', e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Endereço Completo</label>
            <input className={inputClass} placeholder="Rua, nº, Bairro, Cidade - UF" value={form.clienteEndereco} onChange={(e) => update('clienteEndereco', e.target.value)} />
          </div>
        </div>

        {/* 4. Dados do Equipamento */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Smartphone className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Dados do Equipamento</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Tipo de Equipamento</label>
              <select className={inputClass} value={form.dispositivo} onChange={(e) => update('dispositivo', e.target.value)}>
                <option>Smartphone</option>
                <option>Tablet</option>
                <option>Notebook</option>
                <option>Smartwatch</option>
                <option>Console</option>
                <option>Outro</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Marca *</label>
              <input className={inputClass} placeholder="Ex: Samsung, Apple..." value={form.marca} onChange={(e) => update('marca', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Modelo *</label>
              <input className={inputClass} placeholder="Ex: Galaxy S23, iPhone 15..." value={form.modelo} onChange={(e) => update('modelo', e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Número de Série</label>
              <input className={inputClass} placeholder="Número de série" value={form.numeroSerie} onChange={(e) => update('numeroSerie', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>IMEI</label>
              <input className={inputClass} placeholder="Número IMEI" value={form.imei} onChange={(e) => update('imei', e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Acessórios Entregues</label>
            <input className={inputClass} placeholder="Ex: Carregador, cabo USB, capinha..." value={form.acessorios} onChange={(e) => update('acessorios', e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Estado Físico do Equipamento</label>
            <textarea
              className={`${inputClass} min-h-[60px] resize-y`}
              placeholder="Descreva o estado físico: riscos, trincas, amassados..."
              value={form.estadoFisico}
              onChange={(e) => update('estadoFisico', e.target.value)}
            />
          </div>
        </div>

        {/* 5. Problema Relatado */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary mb-2">
            <FileText className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Descrição do Problema</h3>
          </div>
          <div>
            <label className={labelClass}>Problema Relatado *</label>
            <textarea
              className={`${inputClass} min-h-[100px] resize-y`}
              placeholder="Descreva o problema relatado pelo cliente..."
              value={form.problemaDescrito}
              onChange={(e) => update('problemaDescrito', e.target.value)}
            />
          </div>
        </div>

        {/* 8. Peças e Materiais */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-primary">
              <Package className="w-5 h-5" />
              <h3 className="font-semibold text-foreground">Peças / Materiais</h3>
            </div>
            <button type="button" onClick={addPeca} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors">
              <Plus className="w-3.5 h-3.5" /> Adicionar Peça
            </button>
          </div>
          {pecas.length > 0 && (
            <div className="space-y-3">
              <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">
                <span className="col-span-5">Peça</span>
                <span className="col-span-2">Qtd</span>
                <span className="col-span-2">Valor Unit.</span>
                <span className="col-span-2">Total</span>
                <span className="col-span-1"></span>
              </div>
              {pecas.map((peca, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center">
                  <input className={`${inputClass} col-span-5`} placeholder="Nome da peça" value={peca.nome} onChange={(e) => updatePeca(i, 'nome', e.target.value)} />
                  <input type="number" min={1} className={`${inputClass} col-span-2`} value={peca.quantidade} onChange={(e) => updatePeca(i, 'quantidade', parseInt(e.target.value) || 1)} />
                  <input type="number" step="0.01" min={0} className={`${inputClass} col-span-2`} placeholder="0,00" value={peca.valorUnitario || ''} onChange={(e) => updatePeca(i, 'valorUnitario', parseFloat(e.target.value) || 0)} />
                  <span className="col-span-2 text-sm font-medium text-foreground px-1">R$ {(peca.quantidade * peca.valorUnitario).toFixed(2)}</span>
                  <button type="button" onClick={() => removePeca(i)} className="col-span-1 p-1.5 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <div className="text-right text-sm font-semibold text-foreground pr-12">
                Subtotal Peças: R$ {totalPecas.toFixed(2)}
              </div>
            </div>
          )}
        </div>

        {/* 9-11. Valores, Prazo, Garantia */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Wrench className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Valores, Prazo e Garantia</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Mão de Obra (R$)</label>
              <input type="number" step="0.01" className={inputClass} placeholder="0,00" value={form.valorMaoDeObra} onChange={(e) => update('valorMaoDeObra', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Valor Total (R$)</label>
              <div className="px-4 py-2.5 bg-muted/50 border border-input rounded-lg text-sm font-bold text-foreground">
                R$ {valorTotal.toFixed(2)}
              </div>
            </div>
            <div>
              <label className={labelClass}>Previsão de Entrega</label>
              <input type="date" className={inputClass} value={form.dataPrevisao} onChange={(e) => update('dataPrevisao', e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Garantia do Serviço</label>
              <input className={inputClass} placeholder="Ex: 90 dias" value={form.garantia} onChange={(e) => update('garantia', e.target.value)} />
            </div>
          </div>
        </div>

        {/* 13. Observações */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary mb-2">
            <FileText className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Observações</h3>
          </div>
          <textarea
            className={`${inputClass} min-h-[80px] resize-y`}
            placeholder="Observações adicionais..."
            value={form.observacoes}
            onChange={(e) => update('observacoes', e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity shadow-lg"
        >
          <Save className="w-5 h-5" />
          Criar Ordem de Serviço
        </button>
      </form>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, User, Smartphone, FileText } from 'lucide-react';
import { createOrder } from '@/lib/orderStorage';
import { toast } from 'sonner';

export default function NewOrder() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    clienteNome: '',
    clienteTelefone: '',
    dispositivo: 'Smartphone',
    marca: '',
    modelo: '',
    imei: '',
    problemaDescrito: '',
    observacoes: '',
    dataPrevisao: '',
  });

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clienteNome.trim() || !form.clienteTelefone.trim() || !form.marca.trim() || !form.modelo.trim() || !form.problemaDescrito.trim()) {
      toast.error('Preencha todos os campos obrigatórios.');
      return;
    }
    const order = createOrder(form);
    toast.success(`O.S. ${order.numero} criada com sucesso!`);
    navigate(`/ordens/${order.id}`);
  };

  const inputClass =
    'w-full px-4 py-2.5 bg-background border border-input rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow';
  const labelClass = 'block text-sm font-medium text-foreground mb-1.5';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Nova Ordem de Serviço</h1>
        <p className="text-muted-foreground text-sm mt-1">Preencha os dados para criar uma nova O.S.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Cliente */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary mb-2">
            <User className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Dados do Cliente</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nome do Cliente *</label>
              <input className={inputClass} placeholder="Nome completo" value={form.clienteNome} onChange={(e) => update('clienteNome', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Telefone *</label>
              <input className={inputClass} placeholder="(00) 00000-0000" value={form.clienteTelefone} onChange={(e) => update('clienteTelefone', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Dispositivo */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Smartphone className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Dados do Dispositivo</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Tipo</label>
              <select className={inputClass} value={form.dispositivo} onChange={(e) => update('dispositivo', e.target.value)}>
                <option>Smartphone</option>
                <option>Tablet</option>
                <option>Notebook</option>
                <option>Smartwatch</option>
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
          <div>
            <label className={labelClass}>IMEI (opcional)</label>
            <input className={inputClass} placeholder="Número IMEI" value={form.imei} onChange={(e) => update('imei', e.target.value)} />
          </div>
        </div>

        {/* Problema */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary mb-2">
            <FileText className="w-5 h-5" />
            <h3 className="font-semibold text-foreground">Problema e Observações</h3>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Previsão de Entrega</label>
              <input type="date" className={inputClass} value={form.dataPrevisao} onChange={(e) => update('dataPrevisao', e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Observações</label>
            <textarea
              className={`${inputClass} min-h-[80px] resize-y`}
              placeholder="Observações internas..."
              value={form.observacoes}
              onChange={(e) => update('observacoes', e.target.value)}
            />
          </div>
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

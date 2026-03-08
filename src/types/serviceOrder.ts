export type OrderStatus = 'recebido' | 'diagnostico' | 'reparo' | 'pronto' | 'entregue';

export interface ServiceOrder {
  id: string;
  numero: string;
  clienteNome: string;
  clienteTelefone: string;
  dispositivo: string;
  marca: string;
  modelo: string;
  imei?: string;
  problemaDescrito: string;
  diagnostico?: string;
  servicos?: string;
  valorOrcamento?: number;
  valorFinal?: number;
  status: OrderStatus;
  dataCriacao: string;
  dataAtualizacao: string;
  dataPrevisao?: string;
  observacoes?: string;
}

export const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bgColor: string }> = {
  recebido: { label: 'Recebido', color: 'text-info-foreground', bgColor: 'bg-info' },
  diagnostico: { label: 'Em Diagnóstico', color: 'text-warning-foreground', bgColor: 'bg-warning' },
  reparo: { label: 'Em Reparo', color: 'text-primary-foreground', bgColor: 'bg-primary' },
  pronto: { label: 'Pronto', color: 'text-success-foreground', bgColor: 'bg-success' },
  entregue: { label: 'Entregue', color: 'text-muted-foreground', bgColor: 'bg-muted' },
};

export const STATUS_ORDER: OrderStatus[] = ['recebido', 'diagnostico', 'reparo', 'pronto', 'entregue'];

export type OrderStatus = 'aberta' | 'analise' | 'execucao' | 'concluida' | 'cancelada';

export interface Peca {
  nome: string;
  quantidade: number;
  valorUnitario: number;
}

export interface ServiceOrder {
  id: string;
  numero: string;
  // Cliente
  clienteNome: string;
  clienteCpfCnpj?: string;
  clienteTelefone: string;
  clienteEmail?: string;
  clienteEndereco?: string;
  // Equipamento
  dispositivo: string;
  marca: string;
  modelo: string;
  numeroSerie?: string;
  imei?: string;
  acessorios?: string;
  estadoFisico?: string;
  // Problema / Diagnóstico / Serviço
  problemaDescrito: string;
  diagnostico?: string;
  servicos?: string;
  // Peças e Valores
  pecas?: Peca[];
  valorMaoDeObra?: number;
  valorTotal?: number;
  // Prazo / Garantia
  dataPrevisao?: string;
  garantia?: string;
  // Observações
  observacoes?: string;
  // Assinaturas
  assinaturaCliente?: string;
  assinaturaTecnico?: string;
  dataAssinatura?: string;
  // Meta
  status: OrderStatus;
  dataCriacao: string;
  dataAtualizacao: string;
}

export const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bgColor: string }> = {
  aberta: { label: 'Aberta', color: 'text-info-foreground', bgColor: 'bg-info' },
  analise: { label: 'Em Análise', color: 'text-warning-foreground', bgColor: 'bg-warning' },
  execucao: { label: 'Em Execução', color: 'text-primary-foreground', bgColor: 'bg-primary' },
  concluida: { label: 'Concluída', color: 'text-success-foreground', bgColor: 'bg-success' },
  cancelada: { label: 'Cancelada', color: 'text-muted-foreground', bgColor: 'bg-muted' },
};

export const STATUS_ORDER: OrderStatus[] = ['aberta', 'analise', 'execucao', 'concluida', 'cancelada'];

export const EMPRESA = {
  nome: 'Jack Cell',
  subtitulo: 'Assistência Técnica e Acessórios',
  telefone: '(31) 99947-4523',
  instagram: '@JACKCELL705',
  endereco: 'Rua Costa Lacerda, nº 80 - Bairro São Bernardo',
  termos: 'O cliente autoriza a execução do serviço descrito nesta ordem de serviço. Equipamentos não retirados em até 90 (noventa) dias após a comunicação de conclusão do serviço poderão estar sujeitos a cobrança de armazenamento conforme política da empresa. A garantia cobre exclusivamente o serviço realizado, não se estendendo a outros defeitos ou danos causados por mau uso.',
};

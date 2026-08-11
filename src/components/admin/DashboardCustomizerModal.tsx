import React, { useState } from 'react';
import { ShopConfig } from '../../types';
import { 
  X, Check, Star, ArrowUp, ArrowDown, Eye, EyeOff, LayoutGrid, Sparkles, SlidersHorizontal, Layers
} from 'lucide-react';

interface DashboardCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  shopConfig: ShopConfig;
  onSaveConfig: (updatedConfig: Partial<ShopConfig>) => void;
}

export const ALL_DASHBOARD_CARDS = [
  // Indicadores de Agendamento
  { id: 'daily_appointments', title: 'Total Agendamentos do Dia', category: 'Agendamentos', icon: '📅' },
  { id: 'pending_confirmation_count', title: 'Pendentes de Confirmação', category: 'Agendamentos', icon: '🟡' },
  { id: 'confirmed_count', title: 'Agendamentos Confirmados', category: 'Agendamentos', icon: '🟢' },
  { id: 'clients_in_service', title: 'Clientes em Atendimento', category: 'Agendamentos', icon: '✂️' },
  { id: 'clients_waiting', title: 'Clientes Aguardando (Fila)', category: 'Agendamentos', icon: '⏳' },
  { id: 'clients_completed', title: 'Agendamentos Concluídos', category: 'Agendamentos', icon: '✅' },
  { id: 'cancellations', title: 'Agendamentos Cancelados', category: 'Agendamentos', icon: '🔴' },
  { id: 'no_show_count', title: 'Clientes que Não Compareceram', category: 'Agendamentos', icon: '🚫' },
  { id: 'clients_registered', title: 'Clientes Cadastrados', category: 'Agendamentos', icon: '👤' },
  { id: 'next_appointment', title: 'Próximo Atendimento', category: 'Agendamentos', icon: '⏭️' },

  // Indicadores Financeiros & Caixa
  { id: 'caixa_saldo', title: 'Saldo Atual do Caixa', category: 'Financeiro', icon: '💵' },
  { id: 'daily_revenue', title: 'Faturamento do Dia', category: 'Financeiro', icon: '💰' },
  { id: 'weekly_revenue', title: 'Faturamento Semanal', category: 'Financeiro', icon: '📈' },
  { id: 'monthly_revenue', title: 'Faturamento Mensal', category: 'Financeiro', icon: '💵' },
  { id: 'total_expenses', title: 'Despesas Registradas', category: 'Financeiro', icon: '📉' },
  { id: 'net_profit', title: 'Lucro Líquido (Faturamento - Despesas)', category: 'Financeiro', icon: '💎' },
  { id: 'total_received', title: 'Valor Total Recebido (Pago)', category: 'Financeiro', icon: '❇️' },
  { id: 'total_pending', title: 'Valor Pendente a Receber', category: 'Financeiro', icon: '⏳' },
  { id: 'average_ticket', title: 'Ticket Médio por Cliente', category: 'Financeiro', icon: '🏷️' },
  { id: 'top_payment_method', title: 'Forma de Pagamento Mais Utilizada', category: 'Financeiro', icon: '💳' },

  // Indicadores de Estoque & Desempenho
  { id: 'inventory_low_alert', title: 'Alertas de Estoque & Insumos', category: 'Estoque', icon: '📦' },
  { id: 'top_services', title: 'Serviços Mais Vendidos', category: 'Desempenho', icon: '💈' },
  { id: 'top_barber', title: 'Barbeiro Destaque', category: 'Desempenho', icon: '👑' },
  { id: 'busy_hours', title: 'Horários Mais Procurados', category: 'Análise', icon: '⏰' },
  { id: 'client_ratings', title: 'Média de Avaliação dos Clientes', category: 'Análise', icon: '⭐' },
];

export const AVAILABLE_CHARTS = [
  { id: 'revenue_expenses', title: 'Faturamento x Despesas', description: 'Comparativo financeiro mensal', icon: '📊' },
  { id: 'appointments_by_barber', title: 'Atendimentos por Barbeiro', description: 'Volume de cortes realizados por cada profissional', icon: '💈' },
  { id: 'top_services_pie', title: 'Serviços Mais Procurados', description: 'Distribuição dos serviços mais vendidos', icon: '✂️' },
  { id: 'peak_hours_chart', title: 'Horários de Pico', description: 'Ocupação da barbearia por faixa de horário', icon: '⏰' },
];

export const DashboardCustomizerModal: React.FC<DashboardCustomizerModalProps> = ({
  isOpen,
  onClose,
  shopConfig,
  onSaveConfig
}) => {
  const currentConfig = shopConfig.dashboardConfig || {
    enabledCards: ALL_DASHBOARD_CARDS.map(c => c.id),
    favoriteKPIs: ['daily_appointments', 'clients_waiting', 'daily_revenue', 'top_services'],
    layoutDensity: 'comfortable',
    selectedPeriod: 'today',
    enabledCharts: ['revenue_expenses', 'appointments_by_barber', 'top_services_pie', 'peak_hours_chart']
  };

  const [enabledCards, setEnabledCards] = useState<string[]>(
    currentConfig.enabledCards.length > 0 ? currentConfig.enabledCards : ALL_DASHBOARD_CARDS.map(c => c.id)
  );
  const [favoriteKPIs, setFavoriteKPIs] = useState<string[]>(currentConfig.favoriteKPIs || []);
  const [layoutDensity, setLayoutDensity] = useState<'compact' | 'comfortable' | 'spacious'>(
    currentConfig.layoutDensity || 'comfortable'
  );
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | '7days' | 'month' | 'year' | 'custom'>(
    currentConfig.selectedPeriod || 'today'
  );
  const [enabledCharts, setEnabledCharts] = useState<string[]>(
    currentConfig.enabledCharts || AVAILABLE_CHARTS.map(c => c.id)
  );
  const [toastMsg, setToastMsg] = useState('');

  if (!isOpen) return null;

  const handleToggleCard = (cardId: string) => {
    if (enabledCards.includes(cardId)) {
      setEnabledCards(enabledCards.filter(id => id !== cardId));
    } else {
      setEnabledCards([...enabledCards, cardId]);
    }
  };

  const handleToggleChart = (chartId: string) => {
    if (enabledCharts.includes(chartId)) {
      setEnabledCharts(enabledCharts.filter(id => id !== chartId));
    } else {
      setEnabledCharts([...enabledCharts, chartId]);
    }
  };

  const handleToggleFavorite = (cardId: string) => {
    if (favoriteKPIs.includes(cardId)) {
      setFavoriteKPIs(favoriteKPIs.filter(id => id !== cardId));
    } else {
      if (favoriteKPIs.length >= 4) {
        setToastMsg('Você pode destacar no máximo 4 indicadores favoritos!');
        setTimeout(() => setToastMsg(''), 3000);
        return;
      }
      setFavoriteKPIs([...favoriteKPIs, cardId]);
    }
  };

  const handleMoveCard = (index: number, direction: 'up' | 'down') => {
    const newCards = [...enabledCards];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newCards.length) return;
    const temp = newCards[index];
    newCards[index] = newCards[targetIdx];
    newCards[targetIdx] = temp;
    setEnabledCards(newCards);
  };

  const handleSave = () => {
    onSaveConfig({
      dashboardConfig: {
        enabledCards,
        favoriteKPIs,
        layoutDensity,
        selectedPeriod,
        enabledCharts
      }
    });
    setToastMsg('✨ Configurações do Dashboard salvas com sucesso!');
    setTimeout(() => {
      setToastMsg('');
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-[#0E0C12] border border-[#C5A059]/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-white">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-[#17141E] to-[#0E0C12]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059]">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="serif text-xl font-medium text-white flex items-center space-x-2">
                <span>Personalizar Dashboard Administrativo</span>
                <Sparkles className="w-4 h-4 text-[#C5A059]" />
              </h3>
              <p className="text-xs text-gray-400">
                Escolha quais indicadores aparecem na tela inicial, defina seus favoritos e reordene os cards.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          
          {toastMsg && (
            <div className="p-3 bg-[#C5A059]/20 border border-[#C5A059]/50 rounded-xl text-xs font-semibold text-[#C5A059] flex items-center justify-center space-x-2 animate-bounce">
              <Sparkles className="w-4 h-4" />
              <span>{toastMsg}</span>
            </div>
          )}

          {/* Período Padrão dos Dados */}
          <div className="bg-[#14111A] p-4 rounded-xl border border-white/5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#C5A059] flex items-center space-x-2">
              <Sparkles className="w-4 h-4" />
              <span>Período de Análise Padrão do Proprietário</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'today', label: 'Hoje', desc: 'Dados do dia atual' },
                { id: '7days', label: 'Últimos 7 Dias', desc: 'Resumo da semana' },
                { id: 'month', label: 'Este Mês', desc: 'Consolidado mensal' },
                { id: 'year', label: 'Este Ano', desc: 'Visão anual completa' }
              ].map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPeriod(p.id as any)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedPeriod === p.id 
                      ? 'border-[#C5A059] bg-[#C5A059]/20 text-white shadow-lg' 
                      : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                  }`}
                >
                  <div className="text-xs font-bold flex items-center justify-between">
                    <span>{p.label}</span>
                    {selectedPeriod === p.id && <Check className="w-3.5 h-3.5 text-[#C5A059]" />}
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5">{p.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Escolher Gráficos */}
          <div className="bg-[#14111A] p-4 rounded-xl border border-white/5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#C5A059] flex items-center space-x-2">
              <LayoutGrid className="w-4 h-4" />
              <span>Escolher Gráficos a Exibir no Dashboard</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {AVAILABLE_CHARTS.map(chart => {
                const isChartEnabled = enabledCharts.includes(chart.id);
                return (
                  <div
                    key={chart.id}
                    onClick={() => handleToggleChart(chart.id)}
                    className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                      isChartEnabled
                        ? 'border-[#C5A059]/50 bg-[#C5A059]/10 text-white'
                        : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <span className="text-lg">{chart.icon}</span>
                      <div>
                        <div className="text-xs font-bold text-white">{chart.title}</div>
                        <div className="text-[10px] text-gray-400">{chart.description}</div>
                      </div>
                    </div>
                    <div className={`p-1.5 rounded-lg border ${
                      isChartEnabled ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-white/5 border-white/10 text-gray-500'
                    }`}>
                      {isChartEnabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Densidade do Visual */}
          <div className="bg-[#14111A] p-4 rounded-xl border border-white/5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#C5A059] flex items-center space-x-2">
              <Layers className="w-4 h-4" />
              <span>Densidade e Visual das Múltiplas Seções</span>
            </h4>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'compact', label: 'Compacto', desc: 'Mais cards por linha' },
                { id: 'comfortable', label: 'Confortável', desc: 'Tamanho padrão equilibrado' },
                { id: 'spacious', label: 'Espaçoso', desc: 'Foco total com destaque amplo' }
              ].map(d => (
                <button
                  key={d.id}
                  onClick={() => setLayoutDensity(d.id as any)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    layoutDensity === d.id 
                      ? 'border-[#C5A059] bg-[#C5A059]/15 text-white shadow-lg' 
                      : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                  }`}
                >
                  <div className="text-sm font-semibold flex items-center justify-between">
                    <span>{d.label}</span>
                    {layoutDensity === d.id && <Check className="w-4 h-4 text-[#C5A059]" />}
                  </div>
                  <div className="text-[10px] text-gray-500 mt-1">{d.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Seleção de Indicadores Disponíveis */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center space-x-2">
                <LayoutGrid className="w-4 h-4 text-[#C5A059]" />
                <span>Indicadores e Cards Habilitados</span>
              </h4>
              <div className="text-xs text-gray-400">
                <span className="text-[#C5A059] font-bold">{enabledCards.length}</span> de {ALL_DASHBOARD_CARDS.length} visíveis
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ALL_DASHBOARD_CARDS.map(card => {
                const isEnabled = enabledCards.includes(card.id);
                const isFavorite = favoriteKPIs.includes(card.id);
                const orderIndex = enabledCards.indexOf(card.id);

                return (
                  <div
                    key={card.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                      isEnabled 
                        ? 'border-[#C5A059]/40 bg-[#16131D]' 
                        : 'border-white/5 bg-white/[0.02] opacity-60'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">{card.icon}</span>
                      <div>
                        <div className="text-sm font-semibold text-white flex items-center space-x-2">
                          <span>{card.title}</span>
                          {isFavorite && (
                            <span className="px-1.5 py-0.5 text-[9px] bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/40 rounded font-bold uppercase">
                              Favorito
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-gray-400">{card.category}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      {/* Favorite button */}
                      {isEnabled && (
                        <button
                          onClick={() => handleToggleFavorite(card.id)}
                          title={isFavorite ? 'Remover dos Favoritos' : 'Marcar como Favorito'}
                          className={`p-2 rounded-lg border transition-colors ${
                            isFavorite 
                              ? 'bg-[#C5A059]/30 text-[#C5A059] border-[#C5A059]/60' 
                              : 'bg-white/5 text-gray-500 hover:text-white border-white/10'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${isFavorite ? 'fill-[#C5A059]' : ''}`} />
                        </button>
                      )}

                      {/* Reorder Buttons */}
                      {isEnabled && (
                        <div className="flex flex-col space-y-0.5">
                          <button
                            onClick={() => handleMoveCard(orderIndex, 'up')}
                            disabled={orderIndex === 0}
                            className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-400 disabled:opacity-30"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleMoveCard(orderIndex, 'down')}
                            disabled={orderIndex === enabledCards.length - 1}
                            className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-400 disabled:opacity-30"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      {/* Enable/Disable Toggle */}
                      <button
                        onClick={() => handleToggleCard(card.id)}
                        className={`p-2 rounded-lg border transition-colors ${
                          isEnabled 
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' 
                            : 'bg-white/5 text-gray-500 border-white/10 hover:text-white'
                        }`}
                        title={isEnabled ? 'Desativar Card' : 'Ativar Card'}
                      >
                        {isEnabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-white/10 bg-[#14111A] flex items-center justify-between">
          <button
            onClick={() => {
              setEnabledCards(ALL_DASHBOARD_CARDS.map(c => c.id));
              setFavoriteKPIs(['daily_appointments', 'clients_waiting', 'daily_revenue', 'top_services']);
            }}
            className="text-xs text-gray-400 hover:text-white underline"
          >
            Restaurar Padrão
          </button>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-gray-400 bg-white/5 hover:bg-white/10 border border-white/10"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-[#C5A059] hover:bg-[#D4AF37] shadow-lg flex items-center space-x-2"
            >
              <Check className="w-4 h-4" />
              <span>Salvar Dashboard</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

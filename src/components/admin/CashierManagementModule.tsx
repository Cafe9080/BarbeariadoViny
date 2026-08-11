import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Transaction } from '../../types';
import { 
  DollarSign, Plus, Edit2, Trash2, Search, Calendar, Filter, ArrowUpCircle, ArrowDownCircle,
  CreditCard, Wallet, Layers, Eye, EyeOff, SlidersHorizontal, Check, X, FileText, CheckCircle2, TrendingUp, TrendingDown, Clock
} from 'lucide-react';

export const CashierManagementModule: React.FC = () => {
  const { 
    transactions, 
    addTransaction, 
    updateTransaction, 
    deleteTransaction,
    appointments,
    barbers,
    updateAppointmentPaymentStatus
  } = useStore();

  // Active Cashier Sub-tab: 'received' (Caixa Realizado) vs 'forecast' (Agendamentos - Receita Prevista)
  const [activeCashierTab, setActiveCashierTab] = useState<'received' | 'forecast'>('received');
  const [paymentModalApp, setPaymentModalApp] = useState<any | null>(null);
  const [confirmMethod, setConfirmMethod] = useState<any>('pix');

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [periodFilter, setPeriodFilter] = useState<'today' | '7days' | 'month' | 'all' | 'custom'>('today');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'income' | 'expense'>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');

  // Summary indicators visibility toggles
  const [hiddenIndicators, setHiddenIndicators] = useState<string[]>([]);
  const [showIndicatorCustomizer, setShowIndicatorCustomizer] = useState(false);

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  // Form state
  const [txForm, setTxForm] = useState<{
    type: 'income' | 'expense';
    category: string;
    description: string;
    amount: number;
    paymentMethod: 'PIX' | 'Cartão' | 'Dinheiro' | 'Cartão de Débito' | 'Cartão de Crédito' | 'Outro';
    date: string;
    time: string;
    notes: string;
  }>({
    type: 'income',
    category: 'Atendimento',
    description: '',
    amount: 50,
    paymentMethod: 'PIX',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    notes: ''
  });

  const [toastMsg, setToastMsg] = useState('');

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  // Date Calculations
  const todayStr = new Date().toISOString().split('T')[0];
  const now = new Date();
  const weekAgoStr = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const currentMonthPrefix = todayStr.substring(0, 7); // YYYY-MM

  // Filter transactions based on selection
  const filteredTransactions = transactions.filter(t => {
    // Search
    const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.paymentMethod && t.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase()));

    // Type
    const matchesType = typeFilter === 'ALL' || t.type === typeFilter;

    // Payment Method
    const matchesPayment = paymentFilter === 'ALL' || t.paymentMethod === paymentFilter;

    // Period
    let matchesPeriod = true;
    if (periodFilter === 'today') {
      matchesPeriod = t.date === todayStr;
    } else if (periodFilter === '7days') {
      matchesPeriod = t.date >= weekAgoStr;
    } else if (periodFilter === 'month') {
      matchesPeriod = t.date.startsWith(currentMonthPrefix);
    } else if (periodFilter === 'custom') {
      if (customStartDate && t.date < customStartDate) matchesPeriod = false;
      if (customEndDate && t.date > customEndDate) matchesPeriod = false;
    }

    return matchesSearch && matchesType && matchesPayment && matchesPeriod;
  });

  // Calculate Real-Time Totals
  const totalIncome = filteredTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = filteredTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const currentBalance = totalIncome - totalExpense;

  // Global Time Totals
  const todayIncome = transactions.filter(t => t.date === todayStr && t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const todayExpense = transactions.filter(t => t.date === todayStr && t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const todayNet = todayIncome - todayExpense;

  const weekIncome = transactions.filter(t => t.date >= weekAgoStr && t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const monthIncome = transactions.filter(t => t.date.startsWith(currentMonthPrefix) && t.type === 'income').reduce((acc, t) => acc + t.amount, 0);

  // Payment Breakdown
  const paymentMethodBreakdown = ['PIX', 'Cartão', 'Dinheiro', 'Cartão de Débito', 'Cartão de Crédito', 'Outro'].map(pm => {
    const amount = filteredTransactions.filter(t => t.type === 'income' && t.paymentMethod === pm).reduce((acc, t) => acc + t.amount, 0);
    const count = filteredTransactions.filter(t => t.type === 'income' && t.paymentMethod === pm).length;
    return { paymentMethod: pm, amount, count };
  }).filter(pm => pm.amount > 0 || pm.count > 0);

  // Handlers
  const handleOpenAdd = (type: 'income' | 'expense' = 'income') => {
    const nowTime = new Date();
    setTxForm({
      type,
      category: type === 'income' ? 'Atendimento' : 'Insumos',
      description: '',
      amount: 50,
      paymentMethod: 'PIX',
      date: todayStr,
      time: nowTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      notes: ''
    });
    setShowAddModal(true);
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txForm.description.trim() || txForm.amount <= 0) return;

    addTransaction({
      type: txForm.type,
      category: txForm.category,
      description: txForm.description.trim(),
      amount: Number(txForm.amount),
      paymentMethod: txForm.paymentMethod as any,
      notes: txForm.notes
    });

    setShowAddModal(false);
    triggerToast(`✨ Lançamento de R$ ${Number(txForm.amount).toFixed(2)} registrado com sucesso!`);
  };

  const handleOpenEdit = (tx: Transaction) => {
    setSelectedTx(tx);
    setTxForm({
      type: tx.type,
      category: tx.category,
      description: tx.description,
      amount: tx.amount,
      paymentMethod: tx.paymentMethod as any,
      date: tx.date,
      time: tx.time || '12:00',
      notes: tx.notes || ''
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTx || !txForm.description.trim() || txForm.amount <= 0) return;

    updateTransaction({
      ...selectedTx,
      type: txForm.type,
      category: txForm.category,
      description: txForm.description.trim(),
      amount: Number(txForm.amount),
      paymentMethod: txForm.paymentMethod as any,
      date: txForm.date,
      time: txForm.time,
      notes: txForm.notes,
      updatedAt: new Date().toISOString()
    });

    setShowEditModal(false);
    setSelectedTx(null);
    triggerToast(`✨ Lançamento corrigido e saldo recalculado em tempo real!`);
  };

  const handleConfirmDelete = () => {
    if (!selectedTx) return;
    deleteTransaction(selectedTx.id);
    setShowDeleteModal(false);
    setSelectedTx(null);
    triggerToast(`🗑️ Lançamento excluído com sucesso.`);
  };

  const toggleIndicator = (id: string) => {
    if (hiddenIndicators.includes(id)) {
      setHiddenIndicators(hiddenIndicators.filter(i => i !== id));
    } else {
      setHiddenIndicators([...hiddenIndicators, id]);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {toastMsg && (
        <div className="p-4 bg-[#C5A059]/20 border border-[#C5A059] rounded-2xl text-center text-xs font-bold text-[#C5A059] shadow-lg animate-fade-in flex items-center justify-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-[#C5A059]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header & Main Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#0E0C15] p-6 rounded-3xl border border-white/10">
        <div>
          <span className="accent-text text-[10px] font-bold tracking-[0.25em] uppercase block mb-1">
            Módulo Financeiro Oficial
          </span>
          <h3 className="serif text-2xl sm:text-3xl text-white font-bold flex items-center space-x-2">
            <span>Caixa em Tempo Real</span>
            <DollarSign className="w-6 h-6 text-[#C5A059]" />
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Qualquer alteração, adição ou exclusão de lançamento recalcula automaticamente o saldo e os resumos em tempo real.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowIndicatorCustomizer(!showIndicatorCustomizer)}
            className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 font-bold text-xs uppercase tracking-wider transition-all flex items-center space-x-2"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#C5A059]" />
            <span>Resumo Personalizável</span>
          </button>

          <button
            onClick={() => handleOpenAdd('expense')}
            className="px-4 py-3 rounded-2xl bg-red-500/20 hover:bg-red-500/30 text-red-300 font-extrabold text-xs uppercase tracking-wider border border-red-500/40 transition-all flex items-center space-x-1.5"
          >
            <ArrowDownCircle className="w-4 h-4" />
            <span>Nova Saída</span>
          </button>

          <button
            onClick={() => handleOpenAdd('income')}
            className="px-5 py-3 rounded-2xl accent-bg text-black font-extrabold text-xs uppercase tracking-wider hover:scale-105 transition-all shadow-xl flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Entrada</span>
          </button>
        </div>
      </div>

      {/* Customizer for Cashier Summary Indicators */}
      {showIndicatorCustomizer && (
        <div className="p-5 bg-[#14121C] border border-[#C5A059]/40 rounded-3xl space-y-3 animate-fade-in text-xs text-white">
          <div className="flex justify-between items-center">
            <span className="font-bold text-[#C5A059] uppercase tracking-wider flex items-center space-x-2">
              <SlidersHorizontal className="w-4 h-4" />
              <span>Personalizar Indicadores do Resumo do Caixa</span>
            </span>
            <button onClick={() => setShowIndicatorCustomizer(false)} className="text-gray-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-gray-400 text-[11px]">
            Marque ou desmarque quais indicadores devem ser exibidos no painel do caixa:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {[
              { id: 'balance', label: 'Saldo Atual' },
              { id: 'income', label: 'Total Entradas' },
              { id: 'expense', label: 'Total Saídas' },
              { id: 'today', label: 'Total do Dia' },
              { id: 'week', label: 'Total da Semana' },
              { id: 'month', label: 'Total do Mês' }
            ].map(ind => {
              const isHidden = hiddenIndicators.includes(ind.id);
              return (
                <button
                  key={ind.id}
                  onClick={() => toggleIndicator(ind.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center space-x-1.5 ${
                    !isHidden
                      ? 'bg-[#C5A059]/20 border-[#C5A059] text-white'
                      : 'bg-white/5 border-white/10 text-gray-500 line-through'
                  }`}
                >
                  {!isHidden ? <Eye className="w-3.5 h-3.5 text-[#C5A059]" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{ind.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Summary KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {!hiddenIndicators.includes('balance') && (
          <div className="glass p-4 rounded-2xl border-subtle space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Saldo do Período</span>
            <span className={`text-xl font-mono font-extrabold block ${currentBalance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              R$ {currentBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-gray-500 block">Entradas - Saídas</span>
          </div>
        )}

        {!hiddenIndicators.includes('income') && (
          <div className="glass p-4 rounded-2xl border-subtle space-y-1">
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-1">
              <ArrowUpCircle className="w-3.5 h-3.5" />
              <span>Total Entradas</span>
            </span>
            <span className="text-xl font-mono font-extrabold text-emerald-400 block">
              R$ {totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-gray-500 block">No período selecionado</span>
          </div>
        )}

        {!hiddenIndicators.includes('expense') && (
          <div className="glass p-4 rounded-2xl border-subtle space-y-1">
            <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider flex items-center space-x-1">
              <ArrowDownCircle className="w-3.5 h-3.5" />
              <span>Total Saídas</span>
            </span>
            <span className="text-xl font-mono font-extrabold text-red-400 block">
              R$ {totalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-gray-500 block">No período selecionado</span>
          </div>
        )}

        {!hiddenIndicators.includes('today') && (
          <div className="glass p-4 rounded-2xl border-subtle space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total de Hoje</span>
            <span className="text-xl font-mono font-extrabold text-white block">
              R$ {todayIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-gray-500 block">Lançamentos de hoje</span>
          </div>
        )}

        {!hiddenIndicators.includes('week') && (
          <div className="glass p-4 rounded-2xl border-subtle space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total da Semana</span>
            <span className="text-xl font-mono font-extrabold text-[#C5A059] block">
              R$ {weekIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-gray-500 block">Últimos 7 dias</span>
          </div>
        )}

        {!hiddenIndicators.includes('month') && (
          <div className="glass p-4 rounded-2xl border-subtle space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total do Mês</span>
            <span className="text-xl font-mono font-extrabold text-white block">
              R$ {monthIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-gray-500 block">Mês atual</span>
          </div>
        )}
      </div>

      {/* Payment Method Breakdown Cards */}
      {paymentMethodBreakdown.length > 0 && (
        <div className="p-4 bg-[#12101A] rounded-2xl border border-white/10 space-y-3">
          <span className="text-xs font-bold uppercase text-[#C5A059] tracking-wider block flex items-center space-x-2">
            <CreditCard className="w-4 h-4" />
            <span>Faturamento por Forma de Pagamento</span>
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {paymentMethodBreakdown.map(pm => (
              <div key={pm.paymentMethod} className="p-3 bg-white/5 rounded-xl border border-white/5 space-y-1">
                <span className="text-[11px] font-bold text-gray-300 block">{pm.paymentMethod}</span>
                <span className="text-sm font-mono font-extrabold text-[#C5A059] block">
                  R$ {pm.amount.toFixed(2)}
                </span>
                <span className="text-[10px] text-gray-500 block">{pm.count} lançamento{pm.count > 1 ? 's' : ''}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB SWITCHER: CAIXA REALIZADO VS AGENDAMENTOS (RECEITA PREVISTA) */}
      {(() => {
        const pendingAppointments = appointments.filter(a => a.status !== 'cancelled' && a.paymentStatus !== 'paid');
        const totalForecast = pendingAppointments.reduce((acc, a) => acc + (a.totalPrice || a.servicePrice), 0);

        return (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-2 bg-[#12101A] p-2 rounded-2xl border border-white/10">
              <button
                onClick={() => setActiveCashierTab('received')}
                className={`flex-1 w-full py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all ${
                  activeCashierTab === 'received'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Wallet className="w-4 h-4 text-emerald-400" />
                <span>💵 Caixa Realizado ({filteredTransactions.length} Recebidos)</span>
              </button>

              <button
                onClick={() => setActiveCashierTab('forecast')}
                className={`flex-1 w-full py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all ${
                  activeCashierTab === 'forecast'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Clock className="w-4 h-4 text-amber-400" />
                <span>📅 Agendamentos / Receita Prevista ({pendingAppointments.length} Pendentes - R$ {totalForecast.toFixed(2)})</span>
              </button>
            </div>

            {activeCashierTab === 'received' ? (
              <>
                {/* Filter Toolbar */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-[#12101A] rounded-2xl border border-white/10">
                  <div className="relative w-full md:w-72">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Buscar por cliente, serviço ou categoria..."
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
                    {/* Period Filter Buttons */}
                    <div className="flex items-center bg-[#1A1A1A] p-1 rounded-xl border border-white/10 text-xs font-bold">
                      <button
                        onClick={() => setPeriodFilter('today')}
                        className={`px-3 py-1.5 rounded-lg transition-all ${periodFilter === 'today' ? 'bg-[#C5A059] text-black shadow' : 'text-gray-400 hover:text-white'}`}
                      >
                        Hoje
                      </button>
                      <button
                        onClick={() => setPeriodFilter('7days')}
                        className={`px-3 py-1.5 rounded-lg transition-all ${periodFilter === '7days' ? 'bg-[#C5A059] text-black shadow' : 'text-gray-400 hover:text-white'}`}
                      >
                        7 Dias
                      </button>
                      <button
                        onClick={() => setPeriodFilter('month')}
                        className={`px-3 py-1.5 rounded-lg transition-all ${periodFilter === 'month' ? 'bg-[#C5A059] text-black shadow' : 'text-gray-400 hover:text-white'}`}
                      >
                        Este Mês
                      </button>
                      <button
                        onClick={() => setPeriodFilter('all')}
                        className={`px-3 py-1.5 rounded-lg transition-all ${periodFilter === 'all' ? 'bg-[#C5A059] text-black shadow' : 'text-gray-400 hover:text-white'}`}
                      >
                        Tudo
                      </button>
                    </div>

                    {/* Type Filter */}
                    <select
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value as any)}
                      className="bg-[#1A1A1A] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-[#C5A059]"
                    >
                      <option value="ALL">Todas Movimentações</option>
                      <option value="income">Apenas Entradas (+)</option>
                      <option value="expense">Apenas Saídas (-)</option>
                    </select>

                    {/* Payment Method Filter */}
                    <select
                      value={paymentFilter}
                      onChange={(e) => setPaymentFilter(e.target.value)}
                      className="bg-[#1A1A1A] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-[#C5A059]"
                    >
                      <option value="ALL">Todas as Formas de Pagamento</option>
                      <option value="PIX">PIX</option>
                      <option value="Cartão">Cartão</option>
                      <option value="Dinheiro">Dinheiro</option>
                      <option value="Cartão de Débito">Cartão de Débito</option>
                      <option value="Cartão de Crédito">Cartão de Crédito</option>
                      <option value="Outro">Outro</option>
                    </select>
                  </div>
                </div>

                {/* Transactions Table (Caixa Realizado) */}
                <div className="glass rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#14121C] text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-white/10">
                        <tr>
                          <th className="p-4">Data e Hora</th>
                          <th className="p-4">👤 Cliente & ✂️ Serviço</th>
                          <th className="p-4">👨 Barbeiro</th>
                          <th className="p-4">💳 Forma Pagto</th>
                          <th className="p-4">🟡 Status Pagamento</th>
                          <th className="p-4 font-mono">🆔 ID Transação</th>
                          <th className="p-4 text-right">Valor (R$)</th>
                          <th className="p-4 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredTransactions.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="p-8 text-center text-gray-500">
                              <Wallet className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                              Nenhum lançamento confirmado no Caixa para este filtro.
                            </td>
                          </tr>
                        ) : (
                          filteredTransactions.map(t => {
                            const isIncome = t.type === 'income';

                            return (
                              <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                                <td className="p-4 font-mono text-gray-400">
                                  {t.date} <span className="text-gray-600">({t.time || '12:00'})</span>
                                </td>

                                <td className="p-4 text-white font-medium">
                                  <div>
                                    <span className="font-bold text-gray-200 block">{t.clientName || t.description}</span>
                                    <span className="text-[10px] text-gray-400 block">{t.serviceName || t.category}</span>
                                  </div>
                                </td>

                                <td className="p-4 text-gray-300">
                                  {t.barberName || 'Barbearia'}
                                </td>

                                <td className="p-4">
                                  <span className="px-2.5 py-1 bg-white/5 rounded-lg border border-white/10 text-gray-300 font-medium">
                                    {t.paymentMethod}
                                  </span>
                                </td>

                                <td className="p-4">
                                  <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30 text-[10px] font-bold uppercase flex items-center space-x-1 w-fit">
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>PAGO / RECEBIDO</span>
                                  </span>
                                </td>

                                <td className="p-4 font-mono text-[10px] text-gray-400">
                                  {t.transactionCode || t.id}
                                </td>

                                <td className={`p-4 text-right font-mono font-extrabold text-sm ${
                                  isIncome ? 'text-emerald-400' : 'text-red-400'
                                }`}>
                                  {isIncome ? '+' : '-'} R$ {t.amount.toFixed(2)}
                                </td>

                                <td className="p-4 text-right">
                                  <div className="flex items-center justify-end space-x-1.5">
                                    <button
                                      onClick={() => handleOpenEdit(t)}
                                      className="p-1.5 bg-white/5 hover:bg-white/10 text-white rounded-lg border border-white/10 transition-all"
                                      title="Editar Lançamento"
                                    >
                                      <Edit2 className="w-3.5 h-3.5 text-[#C5A059]" />
                                    </button>

                                    <button
                                      onClick={() => {
                                        setSelectedTx(t);
                                        setShowDeleteModal(true);
                                      }}
                                      className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg border border-red-500/30 transition-all"
                                      title="Excluir Lançamento"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              /* TAB 2: RECEITA PREVISTA (AGENDAMENTOS AINDA NÃO PAGOS) */
              <div className="space-y-4">
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-200 text-xs">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-amber-400 flex-shrink-0" />
                    <div>
                      <span className="font-bold block">Regra do Caixa: Separação de Receita Prevista vs Recebida</span>
                      <p className="text-[11px] text-amber-300/80">
                        Agendamentos realizados entram como <strong>Valor Previsto</strong>. O valor só é transferido para o Caixa como <strong>Valor Recebido</strong> após a confirmação do pagamento.
                      </p>
                    </div>
                  </div>
                  <div className="text-right bg-black/40 px-4 py-2 rounded-xl border border-amber-500/30 font-mono">
                    <span className="text-[9px] uppercase font-bold text-gray-400 block">Total Previsto</span>
                    <span className="text-lg font-bold text-amber-400">R$ {totalForecast.toFixed(2)}</span>
                  </div>
                </div>

                <div className="glass rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#14121C] text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-white/10">
                        <tr>
                          <th className="p-4">👤 Cliente</th>
                          <th className="p-4">✂️ Serviço</th>
                          <th className="p-4">👨 Barbeiro</th>
                          <th className="p-4">📅 Data e Horário</th>
                          <th className="p-4">💰 Valor Previsto</th>
                          <th className="p-4">💳 Forma Selecionada</th>
                          <th className="p-4">🟡 Status do Pagamento</th>
                          <th className="p-4 text-right">Ação do Caixa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {pendingAppointments.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="p-8 text-center text-gray-500">
                              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                              Todos os agendamentos já foram pagos e lançados no Caixa!
                            </td>
                          </tr>
                        ) : (
                          pendingAppointments.map(a => (
                            <tr key={a.id} className="hover:bg-white/[0.02] transition-colors">
                              <td className="p-4">
                                <span className="font-bold text-white block">{a.clientName}</span>
                                <span className="text-[10px] text-gray-500 font-mono block">{a.clientPhone}</span>
                              </td>

                              <td className="p-4 text-gray-300 font-medium">
                                {a.serviceName}
                              </td>

                              <td className="p-4 text-gray-300">
                                {a.barberName}
                              </td>

                              <td className="p-4 font-mono text-gray-400">
                                {a.date.split('-').reverse().join('/')} às <span className="text-white font-bold">{a.timeSlot}</span>
                              </td>

                              <td className="p-4 font-mono font-bold text-amber-400">
                                R$ {a.servicePrice.toFixed(2)}
                              </td>

                              <td className="p-4">
                                <span className="px-2.5 py-1 bg-white/5 rounded-lg border border-white/10 text-gray-300 uppercase text-[10px] font-bold">
                                  {a.paymentMethod === 'pix' ? '⚡ PIX' :
                                   a.paymentMethod === 'cash' ? '💵 Dinheiro' :
                                   a.paymentMethod === 'card' ? '💳 Cartão' :
                                   a.paymentMethod === 'pay_at_shop' ? '🏢 No Local' : 'Outro'}
                                </span>
                              </td>

                              <td className="p-4">
                                <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 rounded-lg border border-amber-500/30 text-[10px] font-bold uppercase flex items-center space-x-1 w-fit">
                                  <Clock className="w-3 h-3 text-amber-400" />
                                  <span>PREVISTO (Pendente)</span>
                                </span>
                              </td>

                              <td className="p-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPaymentModalApp(a);
                                    setConfirmMethod(a.paymentMethod || 'pix');
                                  }}
                                  className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-[10px] uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center space-x-1 ml-auto"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>[ 💳 Dar Baixa & Confirmar no Caixa ]</span>
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* MODAL: CONFIRMAR PAGAMENTO E DAR BAIXA NO CAIXA */}
      {paymentModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-[#0E0C12] border border-[#C5A059]/40 rounded-3xl shadow-2xl p-6 text-white space-y-5">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h3 className="serif text-lg font-bold text-white flex items-center space-x-2">
                <Wallet className="w-5 h-5 text-[#C5A059]" />
                <span>Dar Baixa e Lançar no Caixa</span>
              </h3>
              <button onClick={() => setPaymentModalApp(null)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-gray-400">Cliente:</span><span className="font-bold text-white">{paymentModalApp.clientName}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Serviço:</span><span className="font-bold text-white">{paymentModalApp.serviceName}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Barbeiro:</span><span className="font-bold text-white">{paymentModalApp.barberName}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Data/Hora:</span><span className="font-bold text-white">{paymentModalApp.date} às {paymentModalApp.timeSlot}</span></div>
              <div className="flex justify-between border-t border-white/10 pt-2"><span className="text-gray-400">Valor Total:</span><span className="font-mono text-base font-extrabold text-[#C5A059]">R$ {paymentModalApp.servicePrice.toFixed(2)}</span></div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-gray-300 block">
                Confirmar Forma de Pagamento
              </label>
              <select
                value={confirmMethod}
                onChange={(e) => setConfirmMethod(e.target.value)}
                className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
              >
                <option value="pix">⚡ PIX Instantâneo</option>
                <option value="cash">💵 Dinheiro em Espécie</option>
                <option value="card">💳 Cartão (Crédito / Débito)</option>
                <option value="pay_at_shop">🏢 Pagamento no Local</option>
                <option value="other">🔄 Outro</option>
              </select>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setPaymentModalApp(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  updateAppointmentPaymentStatus(
                    paymentModalApp.id,
                    confirmMethod,
                    'paid',
                    paymentModalApp.servicePrice
                  );
                  setPaymentModalApp(null);
                  triggerToast(`✨ Pagamento de R$ ${paymentModalApp.servicePrice.toFixed(2)} registrado e creditado no Caixa Oficial!`);
                }}
                className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20"
              >
                Confirmar e Lançar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NOVO LANÇAMENTO */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#0E0C12] border border-[#C5A059]/40 rounded-3xl shadow-2xl p-6 text-white space-y-5">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5 text-[#C5A059]" />
                <h3 className="serif text-xl font-bold">Adicionar Lançamento no Caixa</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="space-y-4">
              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-2">Tipo de Operação *</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTxForm({ ...txForm, type: 'income', category: 'Atendimento' })}
                    className={`p-3 rounded-xl border text-xs font-bold text-center transition-all flex items-center justify-center space-x-2 ${
                      txForm.type === 'income'
                        ? 'bg-emerald-500 text-black border-emerald-500 font-extrabold shadow-lg'
                        : 'bg-white/5 text-gray-400 border-white/10 hover:border-white/20'
                    }`}
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    <span>Entrada (Receita)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTxForm({ ...txForm, type: 'expense', category: 'Insumos' })}
                    className={`p-3 rounded-xl border text-xs font-bold text-center transition-all flex items-center justify-center space-x-2 ${
                      txForm.type === 'expense'
                        ? 'bg-red-500 text-white border-red-500 font-extrabold shadow-lg'
                        : 'bg-white/5 text-gray-400 border-white/10 hover:border-white/20'
                    }`}
                  >
                    <ArrowDownCircle className="w-4 h-4" />
                    <span>Saída (Despesa)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Descrição do Lançamento *</label>
                <input
                  type="text"
                  required
                  value={txForm.description}
                  onChange={(e) => setTxForm({ ...txForm, description: e.target.value })}
                  placeholder="Ex: Corte de Cabelo João Silva, Compra de Toalhas, Aluguel..."
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Categoria *</label>
                  <select
                    value={txForm.category}
                    onChange={(e) => setTxForm({ ...txForm, category: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  >
                    {txForm.type === 'income' ? (
                      <>
                        <option value="Atendimento">Atendimento / Serviço</option>
                        <option value="Produtos">Venda de Produtos</option>
                        <option value="Bar / Bebidas">Bar / Bebidas</option>
                        <option value="Outras Receitas">Outras Receitas</option>
                      </>
                    ) : (
                      <>
                        <option value="Insumos">Insumos & Produtos</option>
                        <option value="Aluguel">Aluguel / Condomínio</option>
                        <option value="Comissão">Comissão de Barbeiros</option>
                        <option value="Contas">Água, Luz, Internet</option>
                        <option value="Marketing">Marketing & Banners</option>
                        <option value="Outras Despesas">Outras Despesas</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Valor (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={txForm.amount}
                    onChange={(e) => setTxForm({ ...txForm, amount: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Forma de Pagamento *</label>
                <select
                  value={txForm.paymentMethod}
                  onChange={(e) => setTxForm({ ...txForm, paymentMethod: e.target.value as any })}
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                >
                  <option value="PIX">PIX Instantâneo</option>
                  <option value="Dinheiro">Dinheiro em Espécie</option>
                  <option value="Cartão de Crédito">Cartão de Crédito</option>
                  <option value="Cartão de Débito">Cartão de Débito</option>
                  <option value="Cartão">Cartão (Geral)</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>

              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Observações Adicionais</label>
                <textarea
                  rows={2}
                  value={txForm.notes}
                  onChange={(e) => setTxForm({ ...txForm, notes: e.target.value })}
                  placeholder="Informações extras ou observações..."
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 bg-white/5 hover:bg-white/10"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs font-extrabold uppercase text-black bg-[#C5A059] hover:bg-[#D4AF37] shadow-lg flex items-center space-x-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Salvar no Caixa</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDITAR LANÇAMENTO */}
      {showEditModal && selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#0E0C12] border border-[#C5A059]/40 rounded-3xl shadow-2xl p-6 text-white space-y-5">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div className="flex items-center space-x-2">
                <Edit2 className="w-5 h-5 text-[#C5A059]" />
                <h3 className="serif text-xl font-bold">Editar Lançamento</h3>
              </div>
              <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-2">Tipo de Operação *</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTxForm({ ...txForm, type: 'income' })}
                    className={`p-3 rounded-xl border text-xs font-bold text-center transition-all flex items-center justify-center space-x-2 ${
                      txForm.type === 'income'
                        ? 'bg-emerald-500 text-black border-emerald-500 font-extrabold shadow-lg'
                        : 'bg-white/5 text-gray-400 border-white/10'
                    }`}
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    <span>Entrada (Receita)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTxForm({ ...txForm, type: 'expense' })}
                    className={`p-3 rounded-xl border text-xs font-bold text-center transition-all flex items-center justify-center space-x-2 ${
                      txForm.type === 'expense'
                        ? 'bg-red-500 text-white border-red-500 font-extrabold shadow-lg'
                        : 'bg-white/5 text-gray-400 border-white/10'
                    }`}
                  >
                    <ArrowDownCircle className="w-4 h-4" />
                    <span>Saída (Despesa)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Descrição *</label>
                <input
                  type="text"
                  required
                  value={txForm.description}
                  onChange={(e) => setTxForm({ ...txForm, description: e.target.value })}
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Categoria *</label>
                  <input
                    type="text"
                    required
                    value={txForm.category}
                    onChange={(e) => setTxForm({ ...txForm, category: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Valor (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={txForm.amount}
                    onChange={(e) => setTxForm({ ...txForm, amount: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Forma de Pagamento *</label>
                  <select
                    value={txForm.paymentMethod}
                    onChange={(e) => setTxForm({ ...txForm, paymentMethod: e.target.value as any })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  >
                    <option value="PIX">PIX Instantâneo</option>
                    <option value="Dinheiro">Dinheiro</option>
                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                    <option value="Cartão de Débito">Cartão de Débito</option>
                    <option value="Cartão">Cartão (Geral)</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Data *</label>
                  <input
                    type="date"
                    required
                    value={txForm.date}
                    onChange={(e) => setTxForm({ ...txForm, date: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Observações</label>
                <textarea
                  rows={2}
                  value={txForm.notes}
                  onChange={(e) => setTxForm({ ...txForm, notes: e.target.value })}
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 bg-white/5 hover:bg-white/10"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs font-extrabold uppercase text-black bg-[#C5A059] hover:bg-[#D4AF37] shadow-lg flex items-center space-x-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Salvar Alterações</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EXCLUIR LANÇAMENTO */}
      {showDeleteModal && selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-[#0E0C12] border border-red-500/40 rounded-3xl shadow-2xl p-6 text-white space-y-4">
            <div className="flex items-center space-x-3 text-red-400">
              <Trash2 className="w-6 h-6" />
              <h3 className="serif text-lg font-bold text-white">Excluir Lançamento</h3>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              Tem certeza que deseja excluir o lançamento <strong className="text-white">"{selectedTx.description}"</strong> de <strong className="text-[#C5A059]">R$ {selectedTx.amount.toFixed(2)}</strong>?
              O saldo do caixa será recalculado automaticamente em tempo real.
            </p>
            <div className="flex justify-end space-x-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 bg-white/5 hover:bg-white/10"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase text-white bg-red-600 hover:bg-red-700 shadow-lg flex items-center space-x-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Confirmar Exclusão</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

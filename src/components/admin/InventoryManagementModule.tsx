import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { InventoryItem, InventoryMovement } from '../../types';
import { 
  Package, Plus, Search, Edit2, Trash2, AlertTriangle, ArrowUpRight, ArrowDownRight, 
  History, Check, X, SlidersHorizontal, RefreshCw, ShieldAlert, Layers, ChevronRight, TrendingUp, DollarSign
} from 'lucide-react';

export const InventoryManagementModule: React.FC = () => {
  const { 
    inventory, 
    addInventoryItem, 
    updateInventoryItem, 
    deleteInventoryItem, 
    registerStockMovement 
  } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'LOW_STOCK' | 'INACTIVE'>('ALL');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Selected item for actions
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  // Forms
  const [itemForm, setItemForm] = useState<{
    name: string;
    category: string;
    quantity: number;
    minQuantity: number;
    unitPrice: number;
    unit: string;
    supplier: string;
    status: 'active' | 'inactive';
  }>({
    name: '',
    category: 'Consumíveis',
    quantity: 10,
    minQuantity: 5,
    unitPrice: 25.0,
    unit: 'un',
    supplier: 'Distribuidora Barber Pro',
    status: 'active'
  });

  const [movementForm, setMovementForm] = useState<{
    type: 'entry' | 'exit' | 'adjustment';
    quantity: number;
    notes: string;
  }>({
    type: 'entry',
    quantity: 5,
    notes: ''
  });

  const [toastMsg, setToastMsg] = useState('');

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  // Categories list
  const categoriesList = Array.from(new Set(inventory.map(i => i.category || 'Consumíveis')));

  // Filtered inventory
  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.supplier && item.supplier.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;

    let matchesStatus = true;
    if (statusFilter === 'ACTIVE') matchesStatus = item.status !== 'inactive';
    if (statusFilter === 'INACTIVE') matchesStatus = item.status === 'inactive';
    if (statusFilter === 'LOW_STOCK') matchesStatus = item.quantity <= item.minQuantity;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // KPIs
  const totalItemsCount = inventory.length;
  const lowStockItems = inventory.filter(i => i.quantity <= i.minQuantity);
  const lowStockCount = lowStockItems.length;
  const totalValuation = inventory.reduce((acc, i) => acc + (i.quantity * i.unitPrice), 0);

  // Open add modal
  const handleOpenAdd = () => {
    setItemForm({
      name: '',
      category: 'Consumíveis',
      quantity: 10,
      minQuantity: 5,
      unitPrice: 35.0,
      unit: 'un',
      supplier: 'Distribuidora Barber Pro',
      status: 'active'
    });
    setShowAddModal(true);
  };

  // Save add
  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.name.trim()) return;

    addInventoryItem({
      name: itemForm.name.trim(),
      category: itemForm.category,
      quantity: Number(itemForm.quantity),
      minQuantity: Number(itemForm.minQuantity),
      unitPrice: Number(itemForm.unitPrice),
      unit: itemForm.unit,
      supplier: itemForm.supplier.trim(),
      status: itemForm.status,
      movements: [
        {
          id: `mov-${Date.now()}`,
          type: 'entry',
          quantity: Number(itemForm.quantity),
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          notes: 'Cadastro inicial de produto em estoque',
          user: 'Proprietário'
        }
      ]
    });

    setShowAddModal(false);
    triggerToast(`✨ Insumo "${itemForm.name}" cadastrado com sucesso!`);
  };

  // Open edit
  const handleOpenEdit = (item: InventoryItem) => {
    setSelectedItem(item);
    setItemForm({
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      minQuantity: item.minQuantity,
      unitPrice: item.unitPrice,
      unit: item.unit || 'un',
      supplier: item.supplier || '',
      status: item.status || 'active'
    });
    setShowEditModal(true);
  };

  // Save edit
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem || !itemForm.name.trim()) return;

    updateInventoryItem({
      ...selectedItem,
      name: itemForm.name.trim(),
      category: itemForm.category,
      quantity: Number(itemForm.quantity),
      minQuantity: Number(itemForm.minQuantity),
      unitPrice: Number(itemForm.unitPrice),
      unit: itemForm.unit,
      supplier: itemForm.supplier.trim(),
      status: itemForm.status,
      updatedAt: new Date().toISOString().split('T')[0]
    });

    setShowEditModal(false);
    setSelectedItem(null);
    triggerToast(`✨ Produto "${itemForm.name}" atualizado em tempo real!`);
  };

  // Open Movement modal
  const handleOpenMovement = (item: InventoryItem, defaultType: 'entry' | 'exit' | 'adjustment' = 'entry') => {
    setSelectedItem(item);
    setMovementForm({
      type: defaultType,
      quantity: defaultType === 'adjustment' ? item.quantity : 1,
      notes: defaultType === 'entry' ? 'Reposição de estoque' : defaultType === 'exit' ? 'Consumo em bancada' : 'Ajuste de contagem'
    });
    setShowMovementModal(true);
  };

  // Save Movement
  const handleSaveMovement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    registerStockMovement(
      selectedItem.id,
      movementForm.type,
      Number(movementForm.quantity),
      movementForm.notes
    );

    setShowMovementModal(false);
    setSelectedItem(null);
    triggerToast(`🔄 Movimentação de estoque registrada com sucesso!`);
  };

  // Open History
  const handleOpenHistory = (item: InventoryItem) => {
    setSelectedItem(item);
    setShowHistoryModal(true);
  };

  // Delete Item
  const handleConfirmDelete = () => {
    if (!selectedItem) return;
    deleteInventoryItem(selectedItem.id);
    setShowDeleteModal(false);
    triggerToast(`🗑️ Insumo "${selectedItem.name}" removido do sistema.`);
    setSelectedItem(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {toastMsg && (
        <div className="p-4 bg-[#C5A059]/20 border border-[#C5A059] rounded-2xl text-center text-xs font-bold text-[#C5A059] shadow-lg animate-fade-in flex items-center justify-center space-x-2">
          <Check className="w-4 h-4 text-[#C5A059]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Low Stock Banner Alert */}
      {lowStockCount > 0 && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-200 animate-fade-in">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-amber-500/20 rounded-xl text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                Atenção: Alerta de Estoque Mínimo ({lowStockCount} produto{lowStockCount > 1 ? 's' : ''})
              </span>
              <p className="text-xs text-amber-200/80 mt-0.5">
                Os seguintes itens precisam de reposição: {lowStockItems.map(i => i.name).join(', ')}.
              </p>
            </div>
          </div>
          <button
            onClick={() => setStatusFilter('LOW_STOCK')}
            className="px-3.5 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-xs rounded-xl border border-amber-500/40 shrink-0 transition-all"
          >
            Filtrar Insumos Baixos
          </button>
        </div>
      )}

      {/* Header & High-Level KPIs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#0E0C15] p-6 rounded-3xl border border-white/10">
        <div>
          <span className="accent-text text-[10px] font-bold tracking-[0.25em] uppercase block mb-1">
            Gestão de Insumos & Produtos
          </span>
          <h3 className="serif text-2xl sm:text-3xl text-white font-bold flex items-center space-x-2">
            <span>Controle de Estoque Editável</span>
            <Package className="w-6 h-6 text-[#C5A059]" />
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Cadastre, edite, dê entradas e saídas. As alterações recalculam automaticamente o estoque e os dashboards em tempo real.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-3 rounded-2xl accent-bg text-black font-extrabold text-xs uppercase tracking-wider hover:scale-105 transition-all shadow-xl flex items-center space-x-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Novo Insumo</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass p-5 rounded-2xl border-subtle flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Total de Itens</span>
            <span className="text-2xl font-bold text-white font-mono">{totalItemsCount}</span>
            <span className="text-[10px] text-gray-500 block">Cadastrados no catálogo</span>
          </div>
        </div>

        <div className={`glass p-5 rounded-2xl border-subtle flex items-center space-x-4 ${lowStockCount > 0 ? 'border-amber-500/40 bg-amber-500/5' : ''}`}>
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Estoque Baixo</span>
            <span className={`text-2xl font-bold font-mono ${lowStockCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {lowStockCount}
            </span>
            <span className="text-[10px] text-gray-500 block">Abaixo da cota mínima</span>
          </div>
        </div>

        <div className="glass p-5 rounded-2xl border-subtle flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Valor do Estoque</span>
            <span className="text-2xl font-bold text-emerald-400 font-mono">
              R$ {totalValuation.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-gray-500 block">Patrimônio em insumos</span>
          </div>
        </div>

        <div className="glass p-5 rounded-2xl border-subtle flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059] shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Categorias</span>
            <span className="text-2xl font-bold text-white font-mono">{categoriesList.length}</span>
            <span className="text-[10px] text-gray-500 block">Linhas de insumo</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-[#12101A] rounded-2xl border border-white/10">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por produto ou fornecedor..."
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
          {/* Category Selector */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-[#1A1A1A] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-[#C5A059]"
          >
            <option value="ALL">Todas as Categorias</option>
            {categoriesList.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Status Filter Buttons */}
          <div className="flex items-center bg-[#1A1A1A] p-1 rounded-xl border border-white/10 text-xs font-bold">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg transition-all ${statusFilter === 'ALL' ? 'bg-[#C5A059] text-black shadow' : 'text-gray-400 hover:text-white'}`}
            >
              Todos
            </button>
            <button
              onClick={() => setStatusFilter('ACTIVE')}
              className={`px-3 py-1.5 rounded-lg transition-all ${statusFilter === 'ACTIVE' ? 'bg-[#C5A059] text-black shadow' : 'text-gray-400 hover:text-white'}`}
            >
              Ativos
            </button>
            <button
              onClick={() => setStatusFilter('LOW_STOCK')}
              className={`px-3 py-1.5 rounded-lg transition-all ${statusFilter === 'LOW_STOCK' ? 'bg-amber-500 text-black shadow font-extrabold' : 'text-amber-400 hover:text-amber-300'}`}
            >
              Estoque Baixo ({lowStockCount})
            </button>
            <button
              onClick={() => setStatusFilter('INACTIVE')}
              className={`px-3 py-1.5 rounded-lg transition-all ${statusFilter === 'INACTIVE' ? 'bg-gray-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
            >
              Inativos
            </button>
          </div>
        </div>
      </div>

      {/* Table of Inventory Items */}
      <div className="glass rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#14121C] text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-white/10">
              <tr>
                <th className="p-4">Produto / Insumo</th>
                <th className="p-4">Categoria</th>
                <th className="p-4 text-center">Quantidade</th>
                <th className="p-4">Estoque Mín.</th>
                <th className="p-4">Preço Custo/Un.</th>
                <th className="p-4">Fornecedor</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-500">
                    <Package className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                    Nenhum insumo encontrado para os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredInventory.map(item => {
                  const isLow = item.quantity <= item.minQuantity;
                  const isInactive = item.status === 'inactive';

                  return (
                    <tr 
                      key={item.id} 
                      className={`hover:bg-white/[0.02] transition-colors ${
                        isLow ? 'bg-amber-500/5' : ''
                      } ${isInactive ? 'opacity-50' : ''}`}
                    >
                      <td className="p-4 font-bold text-white">
                        <div className="flex items-center space-x-2">
                          <span>{item.name}</span>
                          {isLow && (
                            <span className="px-2 py-0.5 text-[9px] bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded font-bold uppercase tracking-wider flex items-center space-x-1">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Baixo</span>
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-4 text-gray-300">
                        <span className="px-2.5 py-1 bg-white/5 rounded-lg border border-white/10 text-[11px]">
                          {item.category}
                        </span>
                      </td>

                      <td className="p-4 text-center font-mono font-extrabold text-sm">
                        <span className={`px-3 py-1 rounded-xl border ${
                          isLow 
                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' 
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        }`}>
                          {item.quantity} {item.unit || 'un'}
                        </span>
                      </td>

                      <td className="p-4 text-gray-400 font-mono">
                        {item.minQuantity} {item.unit || 'un'}
                      </td>

                      <td className="p-4 font-mono font-bold text-[#C5A059]">
                        R$ {item.unitPrice.toFixed(2)}
                      </td>

                      <td className="p-4 text-gray-400">
                        {item.supplier || 'Não informado'}
                      </td>

                      <td className="p-4">
                        {isInactive ? (
                          <span className="px-2 py-0.5 text-[10px] bg-red-500/20 text-red-400 rounded-full border border-red-500/30 font-bold uppercase">
                            Inativo
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-[10px] bg-emerald-500/20 text-emerald-400 rounded-full border border-emerald-500/30 font-bold uppercase">
                            Ativo
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          {/* Entrada / Saída / Ajuste rápida */}
                          <button
                            onClick={() => handleOpenMovement(item, 'entry')}
                            className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30 transition-all text-[10px] font-bold flex items-center space-x-1"
                            title="Entrada (+) / Saída (-)"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            <span>Entrada</span>
                          </button>

                          <button
                            onClick={() => handleOpenMovement(item, 'exit')}
                            className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-lg border border-amber-500/30 transition-all text-[10px] font-bold flex items-center space-x-1"
                            title="Registrar Consumo / Saída"
                          >
                            <ArrowDownRight className="w-3.5 h-3.5" />
                            <span>Saída</span>
                          </button>

                          {/* Histórico */}
                          <button
                            onClick={() => handleOpenHistory(item)}
                            className="p-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg border border-blue-500/30 transition-all"
                            title="Ver Histórico de Movimentações"
                          >
                            <History className="w-3.5 h-3.5" />
                          </button>

                          {/* Editar */}
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className="p-1.5 bg-white/5 hover:bg-white/10 text-white rounded-lg border border-white/10 transition-all"
                            title="Editar Insumo"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-[#C5A059]" />
                          </button>

                          {/* Remover */}
                          <button
                            onClick={() => {
                              setSelectedItem(item);
                              setShowDeleteModal(true);
                            }}
                            className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg border border-red-500/30 transition-all"
                            title="Excluir Insumo"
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

      {/* MODAL: CADASTRO DE NOVO INSUMO */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#0E0C12] border border-[#C5A059]/40 rounded-3xl shadow-2xl p-6 text-white space-y-5">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div className="flex items-center space-x-2">
                <Package className="w-5 h-5 text-[#C5A059]" />
                <h3 className="serif text-xl font-bold">Cadastrar Novo Insumo</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="space-y-4">
              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Nome do Produto / Insumo *</label>
                <input
                  type="text"
                  required
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  placeholder="Ex: Pomada Matte 150g, Lâmina Feather, Gel Barbeador"
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Categoria *</label>
                  <select
                    value={itemForm.category}
                    onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  >
                    <option value="Consumíveis">Consumíveis</option>
                    <option value="Finalizadores">Finalizadores</option>
                    <option value="Barba">Barba & Barboterapia</option>
                    <option value="Higiene">Higiene & Toalhas</option>
                    <option value="Bebidas">Bebidas / Bar</option>
                    <option value="Outros">Outros Insumos</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Unidade de Medida *</label>
                  <select
                    value={itemForm.unit}
                    onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  >
                    <option value="un">Unidade (un)</option>
                    <option value="cx">Caixa (cx)</option>
                    <option value="pct">Pacote (pct)</option>
                    <option value="ml">Mililitros (ml)</option>
                    <option value="g">Gramas (g)</option>
                    <option value="frasco">Frasco</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Qtd Inicial *</label>
                  <input
                    type="number"
                    min={0}
                    value={itemForm.quantity}
                    onChange={(e) => setItemForm({ ...itemForm, quantity: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Qtd Mínima *</label>
                  <input
                    type="number"
                    min={1}
                    value={itemForm.minQuantity}
                    onChange={(e) => setItemForm({ ...itemForm, minQuantity: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Preço Un. (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={itemForm.unitPrice}
                    onChange={(e) => setItemForm({ ...itemForm, unitPrice: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Fornecedor / Distribuidora</label>
                <input
                  type="text"
                  value={itemForm.supplier}
                  onChange={(e) => setItemForm({ ...itemForm, supplier: e.target.value })}
                  placeholder="Ex: Grooming Pro Brasil"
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
                  <span>Salvar Insumo</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDITAR INSUMO */}
      {showEditModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#0E0C12] border border-[#C5A059]/40 rounded-3xl shadow-2xl p-6 text-white space-y-5">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div className="flex items-center space-x-2">
                <Edit2 className="w-5 h-5 text-[#C5A059]" />
                <h3 className="serif text-xl font-bold">Editar Insumo / Produto</h3>
              </div>
              <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Nome do Produto *</label>
                <input
                  type="text"
                  required
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Categoria *</label>
                  <select
                    value={itemForm.category}
                    onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  >
                    <option value="Consumíveis">Consumíveis</option>
                    <option value="Finalizadores">Finalizadores</option>
                    <option value="Barba">Barba & Barboterapia</option>
                    <option value="Higiene">Higiene & Toalhas</option>
                    <option value="Bebidas">Bebidas / Bar</option>
                    <option value="Outros">Outros Insumos</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Unidade *</label>
                  <select
                    value={itemForm.unit}
                    onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  >
                    <option value="un">Unidade (un)</option>
                    <option value="cx">Caixa (cx)</option>
                    <option value="pct">Pacote (pct)</option>
                    <option value="ml">Mililitros (ml)</option>
                    <option value="g">Gramas (g)</option>
                    <option value="frasco">Frasco</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Quantidade Atual</label>
                  <input
                    type="number"
                    min={0}
                    value={itemForm.quantity}
                    onChange={(e) => setItemForm({ ...itemForm, quantity: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Estoque Mínimo</label>
                  <input
                    type="number"
                    min={1}
                    value={itemForm.minQuantity}
                    onChange={(e) => setItemForm({ ...itemForm, minQuantity: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Preço Un. (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={itemForm.unitPrice}
                    onChange={(e) => setItemForm({ ...itemForm, unitPrice: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Fornecedor</label>
                  <input
                    type="text"
                    value={itemForm.supplier}
                    onChange={(e) => setItemForm({ ...itemForm, supplier: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Status no Catálogo</label>
                  <select
                    value={itemForm.status}
                    onChange={(e) => setItemForm({ ...itemForm, status: e.target.value as any })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  >
                    <option value="active">Ativo (Em Uso)</option>
                    <option value="inactive">Inativo / Desativado</option>
                  </select>
                </div>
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
                  <span>Atualizar Insumo</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: MOVIMENTAÇÃO DE ESTOQUE (ENTRADA / SAÍDA / AJUSTE) */}
      {showMovementModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-[#0E0C12] border border-[#C5A059]/40 rounded-3xl shadow-2xl p-6 text-white space-y-5">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div>
                <h3 className="serif text-xl font-bold text-white">Registrar Movimentação</h3>
                <p className="text-xs text-[#C5A059] font-medium mt-0.5">{selectedItem.name}</p>
              </div>
              <button onClick={() => setShowMovementModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMovement} className="space-y-4">
              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-2">Tipo de Movimentação *</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'entry', label: '➕ Entrada', color: 'emerald' },
                    { id: 'exit', label: '➖ Saída/Consumo', color: 'amber' },
                    { id: 'adjustment', label: '⚙️ Ajuste Direto', color: 'blue' }
                  ].map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setMovementForm({
                        ...movementForm,
                        type: t.id as any,
                        quantity: t.id === 'adjustment' ? selectedItem.quantity : 1
                      })}
                      className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all ${
                        movementForm.type === t.id
                          ? 'bg-[#C5A059] text-black border-[#C5A059] shadow-lg'
                          : 'bg-white/5 text-gray-400 border-white/10 hover:border-white/20'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-1">
                  {movementForm.type === 'entry' ? 'Quantidade a Adicionar' : movementForm.type === 'exit' ? 'Quantidade a Retirar' : 'Nova Quantidade exata em Estoque'}
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={movementForm.quantity}
                  onChange={(e) => setMovementForm({ ...movementForm, quantity: Number(e.target.value) })}
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-sm font-mono text-white focus:border-[#C5A059]"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">
                  Estoque Atual: <strong className="text-white">{selectedItem.quantity} {selectedItem.unit || 'un'}</strong>
                </span>
              </div>

              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Observação / Motivo</label>
                <textarea
                  rows={2}
                  value={movementForm.notes}
                  onChange={(e) => setMovementForm({ ...movementForm, notes: e.target.value })}
                  placeholder="Ex: Compra de fornecedor, uso em lavatório, balanço mensal..."
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowMovementModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 bg-white/5 hover:bg-white/10"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs font-extrabold uppercase text-black bg-[#C5A059] hover:bg-[#D4AF37] shadow-lg flex items-center space-x-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Confirmar Movimentação</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: HISTÓRICO DE MOVIMENTAÇÕES */}
      {showHistoryModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-2xl bg-[#0E0C12] border border-[#C5A059]/40 rounded-3xl shadow-2xl p-6 text-white space-y-5">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div className="flex items-center space-x-2">
                <History className="w-5 h-5 text-[#C5A059]" />
                <div>
                  <h3 className="serif text-xl font-bold">Histórico de Movimentações</h3>
                  <p className="text-xs text-gray-400">{selectedItem.name} — Estoque Atual: <strong className="text-[#C5A059]">{selectedItem.quantity} {selectedItem.unit || 'un'}</strong></p>
                </div>
              </div>
              <button onClick={() => setShowHistoryModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto space-y-3 custom-scrollbar pr-1">
              {(!selectedItem.movements || selectedItem.movements.length === 0) ? (
                <p className="text-center text-xs text-gray-500 py-8">Nenhuma movimentação registrada até o momento.</p>
              ) : (
                selectedItem.movements.map((mov, idx) => (
                  <div key={mov.id || idx} className="p-3.5 bg-[#14121C] rounded-2xl border border-white/5 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-3">
                      {mov.type === 'entry' ? (
                        <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
                          <ArrowUpRight className="w-4 h-4" />
                        </div>
                      ) : mov.type === 'exit' ? (
                        <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
                          <ArrowDownRight className="w-4 h-4" />
                        </div>
                      ) : (
                        <div className="p-2 bg-blue-500/20 text-blue-400 rounded-xl border border-blue-500/30">
                          <RefreshCw className="w-4 h-4" />
                        </div>
                      )}

                      <div>
                        <div className="font-bold text-white flex items-center space-x-2">
                          <span>
                            {mov.type === 'entry' ? 'Entrada' : mov.type === 'exit' ? 'Saída / Consumo' : 'Ajuste de Saldo'}
                          </span>
                          <span className="font-mono text-[#C5A059]">
                            ({mov.type === 'entry' ? '+' : mov.type === 'exit' ? '-' : ''}{mov.quantity} {selectedItem.unit || 'un'})
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400 italic mt-0.5">{mov.notes || 'Sem observações'}</p>
                      </div>
                    </div>

                    <div className="text-right text-[10px] text-gray-500 font-mono">
                      <div>{mov.date} {mov.time || ''}</div>
                      <div>Por: {mov.user || 'Sistema'}</div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl uppercase tracking-wider"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EXCLUIR INSUMO */}
      {showDeleteModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-[#0E0C12] border border-red-500/40 rounded-3xl shadow-2xl p-6 text-white space-y-4">
            <div className="flex items-center space-x-3 text-red-400">
              <Trash2 className="w-6 h-6" />
              <h3 className="serif text-lg font-bold text-white">Confirmar Exclusão</h3>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              Tem certeza que deseja remover o insumo <strong className="text-white">"{selectedItem.name}"</strong>? O histórico e o produto serão excluídos do sistema.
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
                <span>Excluir Produto</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

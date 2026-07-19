import React, { useState } from 'react';
import { AutomationRule } from '../types';
import { Play, Settings, Plus, ToggleLeft, ToggleRight, CheckCircle2, RefreshCw, Zap, MessageSquare, Truck, Mail, Trash2, Edit } from 'lucide-react';

interface AutomationEngineProps {
  rules: AutomationRule[];
  onUpdateRules: (newRules: AutomationRule[]) => void;
}

export default function AutomationEngine({ rules, onUpdateRules }: AutomationEngineProps) {
  const [editingRule, setEditingRule] = useState<AutomationRule | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newRule, setNewRule] = useState({
    title: 'New Automated Workflow',
    trigger: 'order_created' as AutomationRule['trigger'],
    action: 'send_whatsapp' as AutomationRule['action'],
    isActive: true,
    config: {
      template: 'Hi {{customer_name}}, we have received your order {{order_number}}! We will pack it shortly.',
      allowInteractiveButtons: true
    }
  });

  const handleToggle = (id: string) => {
    const updated = rules.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r);
    onUpdateRules(updated);
  };

  const handleDelete = (id: string) => {
    const updated = rules.filter(r => r.id !== id);
    onUpdateRules(updated);
    if (editingRule?.id === id) setEditingRule(null);
  };

  const handleSaveEdit = () => {
    if (!editingRule) return;
    const updated = rules.map(r => r.id === editingRule.id ? editingRule : r);
    onUpdateRules(updated);
    setEditingRule(null);
  };

  const handleCreateRule = () => {
    const rule: AutomationRule = {
      id: 'rule-' + Math.random().toString(36).substr(2, 9),
      ...newRule
    };
    onUpdateRules([...rules, rule]);
    setShowAddModal(false);
  };

  const getTriggerLabel = (trigger: string) => {
    switch (trigger) {
      case 'order_created': return 'Order Placed by Customer';
      case 'status_confirmed': return 'Order Verified/Confirmed';
      case 'status_packed': return 'Order Packed in Flyer Bag';
      case 'low_stock': return 'Product Stock Falls Below 5';
      case 'order_delivered': return 'Courier Delivers Order';
      default: return trigger;
    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'send_whatsapp': return 'Send Custom WhatsApp Template';
      case 'create_postex_shipment': return 'Book automatically on PostEx Courier';
      case 'create_leopard_shipment': return 'Book automatically on Leopard Courier';
      case 'request_review_email': return 'Request review (Carousel widget)';
      default: return action;
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'send_whatsapp': return <MessageSquare className="w-5 h-5 text-emerald-600" />;
      case 'create_postex_shipment':
      case 'create_leopard_shipment': return <Truck className="w-5 h-5 text-blue-600" />;
      case 'request_review_email': return <Mail className="w-5 h-5 text-purple-600" />;
      default: return <Zap className="w-5 h-5 text-indigo-600" />;
    }
  };

  return (
    <div className="space-y-6" id="automation-panel-root">
      {/* Upper Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-gray-100 shadow-xs">
        <div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Zap className="w-5 h-5 text-indigo-600" />
            BuyPak Flow Automation Engine
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">Define trigger-and-action rules to run your store on absolute autopilot.</p>
        </div>
        <button
          id="btn-create-automation"
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create Custom Rule
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Workflows List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider font-mono">Active Pipelines ({rules.length})</div>
          {rules.map(rule => (
            <div 
              key={rule.id}
              className={`p-5 rounded-xl border transition-all ${
                rule.isActive ? 'bg-white border-gray-200/60 shadow-xs' : 'bg-gray-50/50 border-gray-200/30 opacity-70'
              } flex flex-col md:flex-row justify-between items-start md:items-center gap-4`}
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2.5">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                    rule.isActive ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {rule.trigger}
                  </span>
                  <h4 className="text-sm font-bold text-gray-800">{rule.title}</h4>
                </div>
                
                {/* Flow Visualizer */}
                <div className="flex items-center gap-2 text-xs text-gray-500 font-sans">
                  <span className="font-semibold text-gray-700">{getTriggerLabel(rule.trigger)}</span>
                  <span className="text-gray-400">➔</span>
                  <span className="bg-indigo-50/30 p-1 rounded border border-indigo-50 flex items-center gap-1 text-[11px] font-semibold text-indigo-800">
                    {getActionIcon(rule.action)}
                    {getActionLabel(rule.action)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                <button
                  onClick={() => handleToggle(rule.id)}
                  className="p-1 hover:bg-gray-100 rounded-md text-gray-500 hover:text-gray-900 transition-all cursor-pointer"
                  title={rule.isActive ? 'Deactivate' : 'Activate'}
                >
                  {rule.isActive ? (
                    <ToggleRight className="w-8 h-8 text-emerald-500" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-gray-400" />
                  )}
                </button>
                <button
                  onClick={() => setEditingRule(rule)}
                  className="p-2 hover:bg-gray-100 text-gray-600 rounded-lg hover:text-gray-900 cursor-pointer"
                  title="Configure Templates"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(rule.id)}
                  className="p-2 hover:bg-red-50 text-red-500 rounded-lg hover:text-red-600 cursor-pointer"
                  title="Delete Rule"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {rules.length === 0 && (
            <div className="bg-gray-50/50 border border-dashed border-gray-200 rounded-xl p-12 text-center text-gray-400">
              <Zap className="w-10 h-10 text-gray-300 mx-auto mb-2.5" />
              <p className="text-sm font-semibold">No Automation Rules Configured</p>
              <p className="text-xs mt-1">Get started by creating your very first custom trigger-action flow.</p>
            </div>
          )}
        </div>

        {/* Configuration Panel */}
        <div className="lg:col-span-5 bg-white border border-gray-200/80 rounded-xl p-6 shadow-xs h-fit">
          {editingRule ? (
            <div className="space-y-4">
              <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
                <h4 className="text-xs font-bold text-gray-900 font-mono uppercase tracking-wide">Configure Pipeline</h4>
                <button onClick={() => setEditingRule(null)} className="text-xs text-gray-400 hover:text-gray-900 cursor-pointer">Cancel</button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 font-sans uppercase mb-1">Rule Label</label>
                  <input
                    type="text"
                    value={editingRule.title}
                    onChange={(e) => setEditingRule({ ...editingRule, title: e.target.value })}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 font-sans uppercase mb-1">Trigger Event</label>
                  <select
                    value={editingRule.trigger}
                    onChange={(e) => setEditingRule({ ...editingRule, trigger: e.target.value as any })}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-hidden"
                  >
                    <option value="order_created">Customer Places COD Order</option>
                    <option value="status_confirmed">Store Confirms Order</option>
                    <option value="status_packed">Package gets Packed</option>
                    <option value="low_stock">Stock falls below 5 units</option>
                    <option value="order_delivered">Courier reports Delivered</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 font-sans uppercase mb-1">Instant Action</label>
                  <select
                    value={editingRule.action}
                    onChange={(e) => setEditingRule({ ...editingRule, action: e.target.value as any })}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-hidden"
                  >
                    <option value="send_whatsapp">Send WhatsApp Message (Auto templates)</option>
                    <option value="create_postex_shipment">Book automatically on PostEx</option>
                    <option value="create_leopard_shipment">Book automatically on Leopard Courier</option>
                    <option value="request_review_email">Send Product Review Request</option>
                  </select>
                </div>

                {editingRule.action === 'send_whatsapp' && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 font-sans uppercase mb-1">WhatsApp Template Text</label>
                    <textarea
                      value={editingRule.config.template || ''}
                      onChange={(e) => setEditingRule({
                        ...editingRule,
                        config: { ...editingRule.config, template: e.target.value }
                      })}
                      rows={5}
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-mono leading-relaxed focus:outline-hidden focus:border-indigo-500"
                    />
                    <span className="text-[10px] text-gray-400 font-sans mt-1 block leading-normal">
                      Variables: <code className="bg-gray-100 px-1 rounded">{"{{customer_name}}"}</code>, <code className="bg-gray-100 px-1 rounded">{"{{order_number}}"}</code>, <code className="bg-gray-100 px-1 rounded">{"{{order_total}}"}</code>, <code className="bg-gray-100 px-1 rounded">{"{{tracking_number}}"}</code>
                    </span>
                  </div>
                )}

                {editingRule.action.includes('shipment') && (
                  <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-lg text-xs text-blue-800 space-y-1">
                    <span className="font-semibold block text-blue-950">Courier Config</span>
                    <p className="text-[10px] leading-relaxed">
                      This rule maps standard address details (Province, City, Area) directly into the API schemas of your active shipper account. Handover flyer generated instantly.
                    </p>
                  </div>
                )}
              </div>

              <button
                onClick={handleSaveEdit}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold mt-2 cursor-pointer"
              >
                Save Flow Settings
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center text-gray-400">
              <Settings className="w-8 h-8 text-gray-300 mb-2" />
              <p className="text-sm font-semibold text-gray-700">Select an Automation Rule</p>
              <p className="text-xs max-w-xs mt-1">Click the slider gears to customize active templates, WhatsApp interactive buttons, or API hook payload settings.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Rule Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-xl border border-gray-200 p-6 w-full max-w-md shadow-lg space-y-4">
            <div>
              <h4 className="text-base font-bold text-gray-900">Configure Custom Automation</h4>
              <p className="text-xs text-gray-500">Formulate your store logic flow below.</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 font-sans uppercase mb-1">Rule Title</label>
                <input
                  type="text"
                  value={newRule.title}
                  onChange={(e) => setNewRule({ ...newRule, title: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 font-sans uppercase mb-1">Trigger Event</label>
                <select
                  value={newRule.trigger}
                  onChange={(e) => setNewRule({ ...newRule, trigger: e.target.value as any })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white"
                >
                  <option value="order_created">Checkout / Order Placed</option>
                  <option value="status_confirmed">Order Verified</option>
                  <option value="status_packed">Order Packed</option>
                  <option value="low_stock">Stock drops below 5</option>
                  <option value="order_delivered">Courier delivers packages</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 font-sans uppercase mb-1">Execute Action</label>
                <select
                  value={newRule.action}
                  onChange={(e) => setNewRule({ ...newRule, action: e.target.value as any })}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white"
                >
                  <option value="send_whatsapp">Send WhatsApp Message Template</option>
                  <option value="create_postex_shipment">Create shipment instantly on PostEx</option>
                  <option value="create_leopard_shipment">Create shipment instantly on Leopards</option>
                  <option value="request_review_email">Request product reviews via Carousel</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2 border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateRule}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Activate Workflow
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

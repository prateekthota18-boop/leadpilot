"use client";

import React, { useState, useEffect } from 'react';
import { 
  Download, 
  Search, 
  Filter, 
  MoreHorizontal, 
  ExternalLink, 
  MessageSquare, 
  FileText,
  Trash2,
  Globe,
  Phone,
  Loader2,
  CheckCircle2,
  X,
  MessageCircle
} from 'lucide-react';
import { Lead, LeadStatus } from '@/lib/types';
import StatusBadge from '@/components/StatusBadge';

/**
 * Leads Management Page
 * 
 * Main CRM view for managing clinic leads.
 * Features: Filtering, Status Updates, Notes, WhatsApp integration, and CSV Export.
 */
export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [noWebsiteFilter, setNoWebsiteFilter] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [notesText, setNotesText] = useState('');

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);

  const statuses: LeadStatus[] = ['New', 'Contacted', 'Interested', 'Not Interested', 'Closed', 'No Response'];

  useEffect(() => {
    fetchLeads();
    setSelectedIds([]); // Clear selection when filters change
  }, [statusFilter, noWebsiteFilter]);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (noWebsiteFilter) params.append('noWebsite', 'true');
      if (searchTerm) params.append('search', searchTerm);

      const response = await fetch(`/api/leads?${params.toString()}`);
      const data = await response.json();
      setLeads(data.leads || []);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelectLead = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = (filteredLeads: Lead[]) => {
    if (selectedIds.length === filteredLeads.length && filteredLeads.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredLeads.map(l => l.id));
    }
  };

  const bulkUpdateStatus = async (status: LeadStatus) => {
    if (selectedIds.length === 0) return;
    setIsBulkUpdating(true);
    try {
      // Update each selected lead
      const updatePromises = selectedIds.map(id => 
        fetch(`/api/leads/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        })
      );
      
      await Promise.all(updatePromises);
      
      // Update local state
      setLeads(leads.map(l => 
        selectedIds.includes(l.id) ? { ...l, status } : l
      ));
      setSelectedIds([]);
      alert(`Updated ${selectedIds.length} leads to ${status}`);
    } catch (error) {
      console.error('Error in bulk update:', error);
    } finally {
      setIsBulkUpdating(false);
    }
  };

  const formatWhatsAppMessage = (name: string) => {
    // Trim name to first 3 words for a cleaner look
    const trimmedName = name.split(' ').slice(0, 3).join(' ').replace(/[,.]/g, '');
    return encodeURIComponent(`Hey ${trimmedName}, I noticed your clinic doesn't have a website and wanted to discuss how we can help...`);
  };

  const bulkWhatsApp = async () => {
    const selectedLeads = leads.filter(l => selectedIds.includes(l.id) && l.phone);
    if (selectedLeads.length === 0) {
      alert('None of the selected leads have phone numbers.');
      return;
    }

    const batchLimit = 15;
    const leadsToMessage = selectedLeads.slice(0, batchLimit);
    
    alert(`Opening ${leadsToMessage.length} chats one by one (3s delay). Please allow popups and send messages manually.`);

    for (let i = 0; i < leadsToMessage.length; i++) {
      const lead = leadsToMessage[i];
      // Clean phone: remove all non-digits
      let cleanPhone = (lead.phone || '').replace(/\D/g, '');
      
      // Basic country code check (specific for India 91 as per user example)
      if (cleanPhone.length === 10) {
        cleanPhone = '91' + cleanPhone;
      }

      const message = formatWhatsAppMessage(lead.name);
      window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');

      // Wait 3 seconds before opening next tab (except for last one)
      if (i < leadsToMessage.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }
    
    if (selectedLeads.length > batchLimit) {
      alert(`First ${batchLimit} tabs opened. Please process these before sending more.`);
    }
  };

  const updateLeadStatus = async (id: string, status: LeadStatus) => {
    setUpdatingId(id);
    try {
      const response = await fetch(`/api/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      
      if (response.ok) {
        setLeads(leads.map(l => l.id === id ? { ...l, status } : l));
      }
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  const openNotesModal = (lead: Lead) => {
    setSelectedLead(lead);
    setNotesText(lead.notes || '');
    setIsNotesModalOpen(true);
  };

  const saveNotes = async () => {
    if (!selectedLead) return;
    setUpdatingId(selectedLead.id);
    try {
      const response = await fetch(`/api/leads/${selectedLead.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: notesText }),
      });
      
      if (response.ok) {
        setLeads(leads.map(l => l.id === selectedLead.id ? { ...l, notes: notesText } : l));
        setIsNotesModalOpen(false);
      }
    } catch (error) {
      console.error('Error saving notes:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteLead = async (id: string) => {
    if (!confirm('Are you sure you want to delete this lead?')) return;
    try {
      const response = await fetch(`/api/leads/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setLeads(leads.filter(l => l.id !== id));
        setSelectedIds(prev => prev.filter(i => i !== id));
      }
    } catch (error) {
      console.error('Error deleting lead:', error);
    }
  };

  const exportCsv = () => {
    window.open('/api/leads/export', '_blank');
  };

  const openWhatsApp = (phone: string | null, name: string) => {
    if (!phone) {
      alert('Phone number not available for this lead.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    const message = formatWhatsAppMessage(name);
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  };

  const filteredLeads = leads.filter(lead => 
    lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 animate-fade-in relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leads</h1>
          <p className="text-muted mt-1">Manage and track your skincare clinic prospects.</p>
        </div>
        <button 
          onClick={exportCsv}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-surface hover:bg-surface-hover border border-border rounded-xl transition-all"
        >
          <Download size={18} />
          Export CSV
        </button>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-slide-in">
          <div className="bg-accent px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-6 border border-white/10">
            <span className="text-white font-semibold">
              {selectedIds.length} leads selected
            </span>
            <div className="h-6 w-px bg-white/20" />
            <div className="flex items-center gap-3">
              <button 
                onClick={bulkWhatsApp}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all text-sm font-medium"
              >
                <MessageCircle size={16} />
                Send WhatsApp
              </button>
              <button 
                onClick={() => bulkUpdateStatus('Contacted')}
                disabled={isBulkUpdating}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all text-sm font-medium disabled:opacity-50"
              >
                Mark Contacted
              </button>
              <button 
                onClick={() => bulkUpdateStatus('Not Interested')}
                disabled={isBulkUpdating}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all text-sm font-medium disabled:opacity-50"
              >
                Mark Not Interested
              </button>
              <button 
                onClick={() => setSelectedIds([])}
                className="p-2 text-white/60 hover:text-white transition-all"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters & Search */}
      <div className="glass-card p-4 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
          <input 
            type="text" 
            placeholder="Search by name or address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-muted" />
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none"
            >
              <option value="All">All Statuses</option>
              {statuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 cursor-pointer bg-background border border-border rounded-lg px-3 py-2 text-sm">
            <input 
              type="checkbox" 
              checked={noWebsiteFilter}
              onChange={(e) => setNoWebsiteFilter(e.target.checked)}
              className="rounded border-border text-accent focus:ring-accent"
            />
            <span>No Website Only</span>
          </label>
        </div>
      </div>

      {/* Table Section */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-hover border-b border-border">
                <th className="px-6 py-4 w-10">
                  <input 
                    type="checkbox" 
                    checked={selectedIds.length === filteredLeads.length && filteredLeads.length > 0}
                    onChange={() => toggleSelectAll(filteredLeads)}
                    className="w-4 h-4 rounded border-border bg-background text-accent focus:ring-accent cursor-pointer"
                  />
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Clinic Name</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Contact</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Website</th>
                <th className="px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-6 py-4"><div className="h-10 skeleton" /></td></tr>
                ))
              ) : filteredLeads.length > 0 ? (
                filteredLeads.map((lead) => (
                  <tr 
                    key={lead.id} 
                    className={`
                      transition-colors group
                      ${selectedIds.includes(lead.id) ? 'bg-accent/5' : 'hover:bg-surface-hover/50'}
                    `}
                  >
                    <td className="px-6 py-4">
                      <input 
                        type="checkbox" 
                        checked={selectedIds.includes(lead.id)}
                        onChange={() => toggleSelectLead(lead.id)}
                        className="w-4 h-4 rounded border-border bg-background text-accent focus:ring-accent cursor-pointer"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium">{lead.name}</p>
                      <p className="text-xs text-muted line-clamp-1">{lead.address}</p>
                    </td>
                    <td className="px-6 py-4">
                      <select 
                        value={lead.status}
                        disabled={updatingId === lead.id}
                        onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                        className={`
                          text-xs font-medium bg-transparent border-none focus:ring-0 cursor-pointer rounded
                          ${updatingId === lead.id ? 'opacity-50' : 'hover:bg-surface-hover'}
                        `}
                      >
                        {statuses.map(s => <option key={s} value={s} className="bg-surface">{s}</option>)}
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      {lead.phone ? (
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{lead.phone}</span>
                          <button 
                            onClick={() => openWhatsApp(lead.phone, lead.name)}
                            className="p-1.5 text-success hover:bg-success/10 rounded-md transition-colors"
                            title="WhatsApp"
                          >
                            <MessageCircle size={16} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted italic">No phone</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {lead.website ? (
                        <a 
                          href={lead.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-accent hover:underline text-sm"
                        >
                          <Globe size={14} />
                          Visit
                        </a>
                      ) : (
                        <span className="text-xs text-warning">None</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => openNotesModal(lead)}
                          className={`p-2 rounded-lg transition-colors ${lead.notes ? 'text-accent bg-accent/10' : 'text-muted hover:bg-surface-hover'}`}
                          title="Notes"
                        >
                          <FileText size={18} />
                        </button>
                        <button 
                          onClick={() => deleteLead(lead.id)}
                          className="p-2 text-muted hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <p className="text-muted">No leads found matching your criteria.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notes Modal */}
      {isNotesModalOpen && selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-md p-6 animate-slide-in shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Notes for {selectedLead.name}</h3>
              <button onClick={() => setIsNotesModalOpen(false)} className="text-muted hover:text-foreground">
                <X size={24} />
              </button>
            </div>
            <textarea 
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder="Add details about your interaction, follow-ups, etc."
              className="w-full h-40 p-4 bg-surface border border-border rounded-xl focus:outline-none focus:border-accent transition-all resize-none"
            />
            <div className="flex justify-end gap-3 mt-6">
              <button 
                onClick={() => setIsNotesModalOpen(false)}
                className="px-4 py-2 text-muted hover:text-foreground"
              >
                Cancel
              </button>
              <button 
                onClick={saveNotes}
                disabled={updatingId === selectedLead.id}
                className="flex items-center gap-2 px-6 py-2 bg-accent hover:bg-accent-hover text-white rounded-xl font-medium transition-all"
              >
                {updatingId === selectedLead.id && <Loader2 className="animate-spin" size={16} />}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


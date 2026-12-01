"use client"

import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Edit2, Star, CheckCircle, XCircle, Clock, Users as UsersIcon, Download, Phone, Mail, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DashboardModal, ConfirmDeleteModal, fieldInputClass, fieldLabelClass, modalCancelClass, modalPrimaryClass } from '@/components/dashboard-modal';

// Types
export type GuestStatus = 'pending' | 'confirmed' | 'declined' | 'request';

export interface Companion {
  name: string;
  relationship: string;
}

export interface Guest {
  id: string;
  name: string;
  role: string;
  email?: string;
  contact?: string;
  message?: string;
  allowedGuests: number;
  companions: Companion[];
  tableNumber: string;
  isVip: boolean;
  status: GuestStatus;
  addedBy?: string; // Track who added the guest
  createdAt?: string;
}

interface ImprovedGuestListProps {
  guests: Guest[];
  onUpdateGuest: (guest: Guest) => void;
  onDeleteGuest: (id: string) => void;
  onAddGuest: (guest: Omit<Guest, 'id'>) => Promise<void>;
}

const sectionHeadingClass = 'text-[11px] font-semibold uppercase tracking-wide text-gray-400';

export const ImprovedGuestList: React.FC<ImprovedGuestListProps> = ({ 
  guests, 
  onUpdateGuest, 
  onDeleteGuest, 
  onAddGuest
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | GuestStatus>('all');
  const [vipFilter, setVipFilter] = useState<boolean | 'all'>('all');
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [savedGuestName, setSavedGuestName] = useState('');
  const [operationType, setOperationType] = useState<'add' | 'edit' | 'delete'>('add');

  // Form State
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formContact, setFormContact] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formAllowedGuests, setFormAllowedGuests] = useState(1);
  const [formCompanions, setFormCompanions] = useState<Companion[]>([]);
  const [formTable, setFormTable] = useState('');
  const [formIsVip, setFormIsVip] = useState(false);
  const [formStatus, setFormStatus] = useState<GuestStatus>('pending');
  const [formAddedBy, setFormAddedBy] = useState('');

  // Sync companions array with allowedGuests count
  useEffect(() => {
    const companionCount = Math.max(0, formAllowedGuests - 1);
    if (formCompanions.length !== companionCount) {
      const newCompanions = [...formCompanions];
      if (newCompanions.length < companionCount) {
        // Add slots
        for (let i = newCompanions.length; i < companionCount; i++) {
          newCompanions.push({ name: '', relationship: '' });
        }
      } else {
        // Remove slots
        newCompanions.splice(companionCount);
      }
      setFormCompanions(newCompanions);
    }
  }, [formAllowedGuests]);

  // Filter guests
  const filteredGuests = guests.filter(g => {
    const matchesSearch = g.status !== 'request' && 
      (g.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
       g.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
       (g.companions && g.companions.some(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))));
    
    const matchesStatus = statusFilter === 'all' || g.status === statusFilter;
    const matchesVip = vipFilter === 'all' || g.isVip === vipFilter;
    
    return matchesSearch && matchesStatus && matchesVip;
  });

  // Edit: only enable Save when something actually changed
  const normCompanions = (list: Companion[]) =>
    JSON.stringify(list.filter(c => c.name.trim() || c.relationship.trim()).map(c => [c.name.trim(), c.relationship.trim()]));
  const isDirty = !!editingGuest && (
    formName.trim() !== editingGuest.name.trim() ||
    formRole !== (editingGuest.role || '') ||
    formEmail !== (editingGuest.email || '') ||
    formContact !== (editingGuest.contact || '') ||
    formMessage !== (editingGuest.message || '') ||
    formAllowedGuests !== editingGuest.allowedGuests ||
    formTable !== (editingGuest.tableNumber || '') ||
    formIsVip !== editingGuest.isVip ||
    formStatus !== editingGuest.status ||
    formAddedBy !== (editingGuest.addedBy || '') ||
    normCompanions(formCompanions) !== normCompanions(editingGuest.companions || [])
  );

  const hasActiveFilters = searchTerm !== '' || statusFilter !== 'all' || vipFilter !== 'all';

  const resetForm = () => {
    setFormName('');
    setFormRole('');
    setFormEmail('');
    setFormContact('');
    setFormMessage('');
    setFormAllowedGuests(1);
    setFormCompanions([]);
    setFormTable('');
    setFormIsVip(false);
    setFormStatus('pending');
    setFormAddedBy('');
    setEditingGuest(null);
  };

  const handleEdit = (guest: Guest) => {
    setEditingGuest(guest);
    setFormName(guest.name);
    setFormRole(guest.role);
    setFormEmail(guest.email || '');
    setFormContact(guest.contact || '');
    setFormMessage(guest.message || '');
    setFormAllowedGuests(guest.allowedGuests);
    setFormCompanions(guest.companions || []);
    setFormTable(guest.tableNumber);
    setFormIsVip(guest.isVip);
    setFormStatus(guest.status);
    setFormAddedBy(guest.addedBy || '');
    setShowModal(true);
  };

  const handleCompanionChange = (index: number, field: keyof Companion, value: string) => {
    const updated = [...formCompanions];
    updated[index] = { ...updated[index], [field]: value };
    setFormCompanions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setOperationType(editingGuest ? 'edit' : 'add');
    
    const guestData = {
      name: formName,
      role: formRole,
      email: formEmail,
      contact: formContact,
      message: formMessage,
      allowedGuests: formAllowedGuests,
      companions: formCompanions,
      tableNumber: formTable,
      isVip: formIsVip,
      status: editingGuest ? formStatus : 'pending' as GuestStatus,
      addedBy: formAddedBy,
      createdAt: editingGuest?.createdAt || new Date().toISOString(),
    };

    try {
      if (editingGuest) {
        onUpdateGuest({ ...editingGuest, ...guestData });
      } else {
        await onAddGuest(guestData);
      }
      
      // Store guest name for success modal
      setSavedGuestName(formName);
      
      // Wait a bit for the save to complete
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Show success modal
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error saving guest:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
    setShowModal(false);
    resetForm();
  };

  // Delete: open the confirm dialog first
  const [pendingDelete, setPendingDelete] = useState<Guest | null>(null);
  const handleDeleteGuest = (guest: Guest) => setPendingDelete(guest);

  // Success toast closes itself
  useEffect(() => {
    if (!showSuccessModal) return;
    const t = setTimeout(() => handleSuccessModalClose(), 1800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showSuccessModal]);

  const confirmDeleteGuest = async () => {
    const guest = pendingDelete;
    if (!guest) return;

    setIsSaving(true);
    setOperationType('delete');
    setSavedGuestName(guest.name);

    try {
      onDeleteGuest(guest.id);
      
      // Wait a bit for the delete to complete
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setPendingDelete(null);
      setShowModal(false);
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error deleting guest:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportCSV = () => {
    // Create CSV content
    let csv = 'Name,Role,Email,Contact,Status,Allowed Guests,Table,VIP,Added By,Companions\n';
    
    filteredGuests.forEach(guest => {
      const companionsStr = guest.companions
        .map(c => `${c.name} (${c.relationship})`)
        .join('; ');
      
      csv += `"${guest.name}","${guest.role}","${guest.email || ''}","${guest.contact || ''}","${guest.status}",${guest.allowedGuests},"${guest.tableNumber}","${guest.isVip}","${guest.addedBy || ''}","${companionsStr}"\n`;
    });

    // Download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `guest-list-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getStatusIcon = (status: GuestStatus) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'declined': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-amber-500" />;
    }
  };

  const getStatusBadge = (status: GuestStatus) => {
    const colors = {
      confirmed: 'bg-green-100 text-green-700 border-green-300',
      declined: 'bg-red-100 text-red-700 border-red-300',
      pending: 'bg-amber-100 text-amber-700 border-amber-300',
      request: 'bg-blue-100 text-blue-700 border-blue-300',
    };
    return colors[status] || colors.pending;
  };

  // Statistics
  const stats = {
    total: filteredGuests.length,
    confirmed: filteredGuests.filter(g => g.status === 'confirmed').length,
    pending: filteredGuests.filter(g => g.status === 'pending').length,
    declined: filteredGuests.filter(g => g.status === 'declined').length,
    vip: filteredGuests.filter(g => g.isVip).length,
    totalPax: filteredGuests.reduce((sum, g) => sum + g.allowedGuests, 0),
  };

  return (
    <div className="space-y-3 sm:space-y-6">
      {/* Compact summary — phones (status counts live on the filter chips below) */}
      <div className="sm:hidden flex items-center justify-between rounded-lg border border-[#E5DACE] bg-white px-3 py-2 text-[11px] text-gray-500">
        <span><strong className="text-sm text-[#8C6B4F]">{stats.total}</strong> invitations</span>
        <span className="h-4 w-px bg-[#E5DACE]" aria-hidden />
        <span><strong className="text-sm text-blue-700">{stats.totalPax}</strong> pax</span>
        <span className="h-4 w-px bg-[#E5DACE]" aria-hidden />
        <span className="inline-flex items-center gap-1"><Star className="w-3 h-3 text-amber-500 fill-amber-500" /><strong className="text-sm text-purple-700">{stats.vip}</strong> VIP</span>
      </div>

      {/* Statistics Cards — tablets & desktop */}
      <div className="hidden sm:grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-4">
        <div className="bg-white rounded-lg p-2.5 sm:p-4 border border-[#E5DACE] shadow-sm">
          <div className="text-xl sm:text-2xl font-bold text-[#8C6B4F]">{stats.total}</div>
          <div className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide leading-tight">Invitations</div>
        </div>
        <div className="bg-green-50 rounded-lg p-2.5 sm:p-4 border border-green-200 shadow-sm">
          <div className="text-xl sm:text-2xl font-bold text-green-700">{stats.confirmed}</div>
          <div className="text-[10px] sm:text-xs text-gray-600 uppercase tracking-wide leading-tight">Confirmed</div>
        </div>
        <div className="bg-amber-50 rounded-lg p-2.5 sm:p-4 border border-amber-200 shadow-sm">
          <div className="text-xl sm:text-2xl font-bold text-amber-700">{stats.pending}</div>
          <div className="text-[10px] sm:text-xs text-gray-600 uppercase tracking-wide leading-tight">Pending</div>
        </div>
        <div className="bg-red-50 rounded-lg p-2.5 sm:p-4 border border-red-200 shadow-sm">
          <div className="text-xl sm:text-2xl font-bold text-red-700">{stats.declined}</div>
          <div className="text-[10px] sm:text-xs text-gray-600 uppercase tracking-wide leading-tight">Declined</div>
        </div>
        <div className="bg-purple-50 rounded-lg p-2.5 sm:p-4 border border-purple-200 shadow-sm">
          <div className="text-xl sm:text-2xl font-bold text-purple-700">{stats.vip}</div>
          <div className="text-[10px] sm:text-xs text-gray-600 uppercase tracking-wide leading-tight">VIP Guests</div>
        </div>
        <div className="bg-blue-50 rounded-lg p-2.5 sm:p-4 border border-blue-200 shadow-sm">
          <div className="text-xl sm:text-2xl font-bold text-blue-700">{stats.totalPax}</div>
          <div className="text-[10px] sm:text-xs text-gray-600 uppercase tracking-wide leading-tight">Total Pax</div>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="flex flex-col lg:flex-row gap-2 sm:gap-3 lg:gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
          <input 
            type="search" 
            placeholder="Search name, role, or companion..." 
            className="w-full h-10 sm:h-auto pl-9 sm:pl-10 pr-10 py-2 sm:py-2.5 bg-white border border-[#E5DACE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#BFA27C]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        
        {/* Quick filter chips — phones */}
        <div className="sm:hidden -mx-3 flex gap-1.5 overflow-x-auto px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {([
            { key: 'all', label: 'All', count: guests.filter(g => g.status !== 'request').length },
            { key: 'confirmed', label: 'Confirmed', count: guests.filter(g => g.status === 'confirmed').length },
            { key: 'pending', label: 'Pending', count: guests.filter(g => g.status === 'pending').length },
            { key: 'declined', label: 'Declined', count: guests.filter(g => g.status === 'declined').length },
          ] as const).map(chip => {
            const active = statusFilter === chip.key && vipFilter === 'all';
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => { setStatusFilter(chip.key); setVipFilter('all'); }}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3 h-8 text-[11px] font-semibold transition-colors ${
                  active ? 'bg-[#8C6B4F] border-[#8C6B4F] text-white' : 'bg-white border-[#E5DACE] text-[#6E4C3A]'
                }`}
              >
                {chip.label} <span className={active ? 'opacity-80' : 'text-gray-400'}>{chip.count}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => { setVipFilter(vipFilter === true ? 'all' : true); }}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3 h-8 text-[11px] font-semibold transition-colors inline-flex items-center gap-1 ${
              vipFilter === true ? 'bg-amber-500 border-amber-500 text-white' : 'bg-white border-[#E5DACE] text-[#6E4C3A]'
            }`}
          >
            <Star className="w-3 h-3" /> VIP
          </button>
        </div>

        <div className="grid grid-cols-2 sm:flex gap-2">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="hidden sm:block h-11 sm:h-auto bg-white border border-[#E5DACE] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#BFA27C] text-sm"
            aria-label="Filter by RSVP status"
          >
            <option value="all">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending</option>
            <option value="declined">Declined</option>
          </select>

          <select 
            value={String(vipFilter)}
            onChange={(e) => setVipFilter(e.target.value === 'all' ? 'all' : e.target.value === 'true')}
            className="hidden sm:block h-11 sm:h-auto bg-white border border-[#E5DACE] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#BFA27C] text-sm"
            aria-label="Filter by VIP"
          >
            <option value="all">All Guests</option>
            <option value="true">VIP Only</option>
            <option value="false">Regular</option>
          </select>

          <Button 
            onClick={handleExportCSV}
            variant="outline"
            size="sm"
            className="h-9 text-xs sm:text-sm bg-white border-[#E5DACE] text-[#8C6B4F] hover:bg-[#F3E5CF]"
          >
            <Download className="w-4 h-4 mr-1.5 sm:mr-2" />
            Export CSV
          </Button>

          <Button 
            onClick={() => { resetForm(); setShowModal(true); }}
            className="h-9 text-xs sm:text-sm bg-[#8C6B4F] text-white hover:bg-[#6E4C3A]"
          >
            <Plus className="w-4 h-4 mr-1.5 sm:mr-2" />
            Add Guest
          </Button>
        </div>
      </div>

      {/* Result count + clear filters */}
      <div className="flex items-center justify-between gap-3 sm:-mt-2 text-[11px] sm:text-sm text-gray-500">
        <span>
          Showing <strong className="text-[#6E4C3A]">{filteredGuests.length}</strong>{' '}
          {filteredGuests.length === 1 ? 'invitation' : 'invitations'}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => { setSearchTerm(''); setStatusFilter('all'); setVipFilter('all'); }}
            className="font-medium text-[#8C6B4F] underline-offset-2 hover:underline py-1"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Guest cards — phones */}
      <div className="md:hidden space-y-2">
        {filteredGuests.length === 0 ? (
          <div className="bg-white rounded-lg border border-[#E5DACE] px-6 py-8 text-center text-gray-400">
            <UsersIcon className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-xs">No guests found matching your filters</p>
          </div>
        ) : (
          filteredGuests.map(guest => (
            <div key={guest.id} className="bg-white rounded-lg border border-[#E5DACE] shadow-sm px-3 py-2.5">
              {/* Name + status */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex items-center gap-1">
                  {guest.isVip && <Star className="w-3.5 h-3.5 shrink-0 text-amber-500 fill-amber-500" />}
                  <h3 className="text-sm font-semibold text-gray-800 leading-snug break-words">{guest.name}</h3>
                </div>
                <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium border ${getStatusBadge(guest.status)} flex items-center gap-1 [&_svg]:w-3 [&_svg]:h-3`}>
                  {getStatusIcon(guest.status)}
                  <span className="capitalize">{guest.status}</span>
                </span>
              </div>

              {/* Meta line */}
              <p className="mt-1 text-[11px] text-gray-500">
                <span className="font-medium text-[#6E4C3A]">{guest.allowedGuests} pax</span>
                {' · '}Table {guest.tableNumber || 'TBD'}
                {guest.role && <>{' · '}{guest.role}</>}
              </p>

              {guest.companions && guest.companions.length > 0 && (
                <p className="mt-0.5 text-[11px] italic text-[#8C6B4F] line-clamp-2">
                  + {guest.companions.map(c => c.name || 'Unnamed').join(', ')}
                </p>
              )}

              {/* Contact shortcuts + actions */}
              <div className="mt-2 flex items-center gap-1.5 border-t border-[#F3EDE4] pt-2">
                {guest.contact && (
                  <a
                    href={`tel:${guest.contact}`}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5DACE] text-[#6E4C3A] active:bg-[#F3E5CF]"
                    aria-label={`Call ${guest.name}`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                )}
                {guest.email && (
                  <a
                    href={`mailto:${guest.email}`}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5DACE] text-[#6E4C3A] active:bg-[#F3E5CF]"
                    aria-label={`Email ${guest.name}`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                  </a>
                )}
                {guest.addedBy && (
                  <span className="min-w-0 truncate text-[10px] text-gray-400">by {guest.addedBy}</span>
                )}
                <div className="ml-auto flex shrink-0 gap-1.5">
                  <button
                    onClick={() => handleEdit(guest)}
                    className="flex h-8 items-center gap-1 rounded-md border border-[#E5DACE] px-2.5 text-xs font-medium text-[#6E4C3A] active:bg-[#F3E5CF]"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleDeleteGuest(guest)}
                    disabled={isSaving}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-red-200 text-red-600 active:bg-red-50 disabled:opacity-50"
                    aria-label={`Delete ${guest.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Guest Table — tablets & desktop */}
      <div className="hidden md:block bg-white rounded-xl shadow-sm border border-[#E5DACE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#F3E5CF] text-[#6E4C3A]">
              <tr>
                <th className="px-6 py-3 font-semibold uppercase text-xs">Name & Companions</th>
                <th className="px-6 py-3 font-semibold uppercase text-xs">Role</th>
                <th className="px-6 py-3 font-semibold uppercase text-xs">Contact</th>
                <th className="px-6 py-3 font-semibold uppercase text-xs text-center">Pax</th>
                <th className="px-6 py-3 font-semibold uppercase text-xs text-center">Table</th>
                <th className="px-6 py-3 font-semibold uppercase text-xs text-center">Status</th>
                <th className="px-6 py-3 font-semibold uppercase text-xs text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DACE]">
              {filteredGuests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    <UsersIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No guests found matching your filters</p>
                  </td>
                </tr>
              ) : (
                filteredGuests.map(guest => (
                  <tr key={guest.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <div className="flex items-center space-x-2">
                          {guest.isVip && <Star className="w-4 h-4 text-amber-500 fill-amber-500" />}
                          <span className="font-medium text-gray-800">{guest.name}</span>
                        </div>
                        {guest.companions && guest.companions.length > 0 && (
                          <div className="mt-1 space-y-0.5">
                            {guest.companions.map((c, i) => (
                              <div key={i} className="flex items-center space-x-1 text-[10px] text-[#8C6B4F] italic leading-tight">
                                <UsersIcon className="w-2.5 h-2.5" />
                                <span>{c.name || 'Unnamed'} ({c.relationship || 'Companion'})</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {guest.addedBy && (
                          <div className="mt-1 text-[9px] text-gray-400">Added by: {guest.addedBy}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-sm">{guest.role}</td>
                    <td className="px-6 py-4 text-xs">
                      {guest.email && <div className="text-gray-600">{guest.email}</div>}
                      {guest.contact && <div className="text-gray-500">{guest.contact}</div>}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-semibold text-[#8C6B4F]">{guest.allowedGuests}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-2 py-1 bg-gray-100 rounded text-xs font-bold text-gray-600">
                        {guest.tableNumber || 'TBD'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(guest.status)} flex items-center gap-1`}>
                          {getStatusIcon(guest.status)}
                          <span className="capitalize">{guest.status}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-3">
                        <button 
                          onClick={() => handleEdit(guest)} 
                          className="p-2 -m-1 rounded-md text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                          title="Edit guest"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteGuest(guest)} 
                          className="p-2 -m-1 rounded-md text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                          title="Delete guest"
                          disabled={isSaving}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <DashboardModal
        open={showModal}
        onClose={() => { setShowModal(false); resetForm(); }}
        size="lg"
        title={editingGuest ? `Edit ${editingGuest.name}` : 'Add Guest'}
        description={
          editingGuest
            ? `Currently ${editingGuest.status === 'confirmed' ? 'attending' : editingGuest.status} · ${editingGuest.allowedGuests} pax${editingGuest.tableNumber ? ` · Table ${editingGuest.tableNumber}` : ''}`
            : 'Only the name is required. The guest starts as Pending and confirms through the RSVP form.'
        }
        icon={editingGuest ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
        busy={isSaving}
        busyLabel="Saving guest..."
        footerClassName={editingGuest ? 'grid-cols-[2.5rem_1fr_1fr] sm:[&>*:first-child]:mr-auto' : undefined}
        footer={
          <>
            {editingGuest && (
              <button
                type="button"
                onClick={() => setPendingDelete(editingGuest)}
                disabled={isSaving}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 disabled:opacity-50"
                aria-label={`Delete ${editingGuest.name}`}
                title="Delete guest"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => { setShowModal(false); resetForm(); }}
              className={modalCancelClass}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="guest-form"
              className={modalPrimaryClass}
              disabled={isSaving || (!!editingGuest && !isDirty)}
            >
              {editingGuest ? (isDirty ? 'Save Changes' : 'No changes') : 'Add Guest'}
            </button>
          </>
        }
      >
            <form id="guest-form" onSubmit={handleSubmit} className="space-y-4">
              <p className={sectionHeadingClass}>Guest</p>
              {/* Name + relationship */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="min-w-0">
                  <label htmlFor="g-name" className={fieldLabelClass}>
                    Full name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="g-name"
                    required
                    autoComplete="off"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    type="text"
                    placeholder="e.g. Maria Santos"
                    className={fieldInputClass}
                  />
                </div>
                <div className="min-w-0">
                  <label htmlFor="g-role" className={fieldLabelClass}>Relationship</label>
                  <input
                    id="g-role"
                    value={formRole}
                    onChange={e => setFormRole(e.target.value)}
                    type="text"
                    placeholder="e.g. Friend, Family"
                    className={fieldInputClass}
                  />
                </div>
              </div>

              {/* RSVP status — edit only (new guests start as Pending and confirm via the RSVP form) */}
              {editingGuest && (
              <div>
                <span className={fieldLabelClass}>
                  RSVP status
                </span>
                <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="RSVP status">
                  {([
                    { value: 'pending', label: 'Pending', Icon: Clock, on: 'border-amber-400 bg-amber-50 text-amber-700' },
                    { value: 'confirmed', label: 'Attending', Icon: CheckCircle, on: 'border-green-500 bg-green-50 text-green-700' },
                    { value: 'declined', label: 'Declined', Icon: XCircle, on: 'border-red-400 bg-red-50 text-red-700' },
                  ] as const).map(opt => {
                    const active = formStatus === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setFormStatus(opt.value)}
                        className={`flex h-10 items-center justify-center gap-1 rounded-lg border text-xs font-semibold transition-colors ${
                          active ? opt.on : 'border-[#E5E7EB] bg-white text-gray-500'
                        }`}
                      >
                        <opt.Icon className="w-3.5 h-3.5" /> {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              )}

              <p className={`${sectionHeadingClass} pt-1`}>Seating</p>
              {/* Pax stepper + table + VIP */}
              <div className="grid grid-cols-2 gap-3">
                <div className="min-w-0">
                  <span className={fieldLabelClass}>No. of guests (pax)</span>
                  <div className="flex h-10 items-center rounded-lg border border-[#E5E7EB] bg-white">
                    <button
                      type="button"
                      onClick={() => setFormAllowedGuests(Math.max(1, formAllowedGuests - 1))}
                      disabled={formAllowedGuests <= 1}
                      className="flex h-full w-10 shrink-0 items-center justify-center text-lg font-semibold text-[#8C6B4F] disabled:text-gray-300"
                      aria-label="Fewer guests"
                    >
                      −
                    </button>
                    <span className="flex-1 text-center text-sm font-bold text-[#6E4C3A]" aria-live="polite">{formAllowedGuests}</span>
                    <button
                      type="button"
                      onClick={() => setFormAllowedGuests(Math.min(20, formAllowedGuests + 1))}
                      disabled={formAllowedGuests >= 20}
                      className="flex h-full w-10 shrink-0 items-center justify-center text-lg font-semibold text-[#8C6B4F] disabled:text-gray-300"
                      aria-label="More guests"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="min-w-0">
                  <label htmlFor="g-table" className={fieldLabelClass}>Table</label>
                  <input
                    id="g-table"
                    value={formTable}
                    onChange={e => setFormTable(e.target.value)}
                    type="text"
                    placeholder="e.g. 5"
                    className={fieldInputClass}
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5">
                <span className="flex items-center gap-2 text-sm font-medium text-[#374151]">
                  <Star className={`w-4 h-4 ${formIsVip ? 'text-amber-500 fill-amber-500' : 'text-gray-400'}`} />
                  VIP guest
                </span>
                <input
                  type="checkbox"
                  checked={formIsVip}
                  onChange={e => setFormIsVip(e.target.checked)}
                  className="peer sr-only"
                />
                <span className="relative h-6 w-10 shrink-0 rounded-full bg-gray-200 transition-colors peer-checked:bg-amber-500 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-4" aria-hidden />
              </label>

              {/* Companions */}
              {formAllowedGuests > 1 && (
                <div className="rounded-lg border border-[#E5DACE] bg-[#FDFBF7] p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#8C6B4F]">
                    <UsersIcon className="w-3.5 h-3.5" />
                    Additional guests ({formAllowedGuests - 1})
                    <span className="font-normal text-gray-400">· optional</span>
                  </p>
                  <div className="mt-2 space-y-2">
                    {formCompanions.map((comp, idx) => (
                      <div key={idx} className="grid grid-cols-[1.5rem_1fr_1fr] items-center gap-2">
                        <span className="text-center text-[11px] font-semibold text-gray-400">{idx + 2}</span>
                        <input
                          value={comp.name}
                          onChange={e => handleCompanionChange(idx, 'name', e.target.value)}
                          placeholder="Name"
                          aria-label={`Guest ${idx + 2} name`}
                          type="text"
                          className={fieldInputClass}
                        />
                        <input
                          value={comp.relationship}
                          onChange={e => handleCompanionChange(idx, 'relationship', e.target.value)}
                          placeholder="Relation"
                          aria-label={`Guest ${idx + 2} relationship`}
                          type="text"
                          className={fieldInputClass}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional details */}
              <fieldset className="space-y-3 border-t border-[#F3F4F6] pt-3">
                <legend className="sr-only">Optional details</legend>
                <p className={sectionHeadingClass}>{editingGuest ? 'Contact & notes' : 'Other'} <span className="normal-case font-normal tracking-normal">· optional</span></p>
                {editingGuest && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <label htmlFor="g-phone" className={fieldLabelClass}>Phone</label>
                    <input
                      id="g-phone"
                      value={formContact}
                      onChange={e => setFormContact(e.target.value)}
                      type="tel"
                      inputMode="tel"
                      placeholder="09XX XXX XXXX"
                      className={fieldInputClass}
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="g-email" className={fieldLabelClass}>Email</label>
                    <input
                      id="g-email"
                      value={formEmail}
                      onChange={e => setFormEmail(e.target.value)}
                      type="email"
                      inputMode="email"
                      placeholder="name@example.com"
                      className={fieldInputClass}
                    />
                  </div>
                </div>
                )}
                <div>
                  <label htmlFor="g-addedby" className={fieldLabelClass}>Added by</label>
                  <input
                    id="g-addedby"
                    value={formAddedBy}
                    onChange={e => setFormAddedBy(e.target.value)}
                    type="text"
                    placeholder="e.g. Bride, Groom"
                    className={fieldInputClass}
                  />
                </div>
                {editingGuest && (
                <div>
                  <label htmlFor="g-message" className={fieldLabelClass}>Note / message</label>
                  <textarea
                    id="g-message"
                    value={formMessage}
                    onChange={e => setFormMessage(e.target.value)}
                    rows={2}
                    placeholder="Anything to remember about this guest"
                    className={`${fieldInputClass.replace('h-10', 'min-h-[4.5rem]')} py-2 resize-none`}
                  ></textarea>
                </div>
                )}
              </fieldset>
            </form>
      </DashboardModal>

      {/* Delete confirmation */}
      <ConfirmDeleteModal
        open={!!pendingDelete}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDeleteGuest}
        busy={isSaving}
        title="Delete this guest?"
        confirmLabel="Delete guest"
        itemName={pendingDelete?.name ?? ''}
        detail={pendingDelete?.role || undefined}
        chips={
          pendingDelete && (
            <>
              <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${getStatusBadge(pendingDelete.status)}`}>
                {pendingDelete.status === 'confirmed' ? 'attending' : pendingDelete.status}
              </span>
              <span className="rounded-full bg-[#F3E5CF]/70 px-2 py-0.5 text-[10px] font-medium text-[#6E4C3A]">
                {pendingDelete.allowedGuests} pax
              </span>
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
                Table {pendingDelete.tableNumber || 'TBD'}
              </span>
              {pendingDelete.isVip && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700">VIP</span>
              )}
            </>
          )
        }
        warning={(() => {
          const names = (pendingDelete?.companions ?? []).map(c => c.name.trim()).filter(Boolean);
          if (names.length) return `Their ${names.length === 1 ? 'companion' : `${names.length} companions`} (${names.join(', ')}) will also be removed.`;
          if (pendingDelete && pendingDelete.allowedGuests > 1) return `All ${pendingDelete.allowedGuests} seats for this invitation will be freed.`;
          return undefined;
        })()}
      />

      {/* Success — small, closes by itself */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/30 p-6" onClick={handleSuccessModalClose}>
          <div
            role="status"
            className="w-full max-w-xs rounded-2xl bg-white px-5 py-5 text-center shadow-2xl animate-in zoom-in-95 fade-in duration-200"
          >
            <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <p className="text-sm font-semibold text-gray-800">
              {operationType === 'delete' ? 'Guest deleted' : operationType === 'edit' ? 'Changes saved' : 'Guest added'}
            </p>
            <p className="mt-0.5 text-xs text-gray-500 break-words">{savedGuestName}</p>
          </div>
        </div>
      )}
    </div>
  );
};


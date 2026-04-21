import React, { useState } from 'react';
import { FiSearch, FiEdit2, FiTrash2, FiPlus, FiBox, FiX, FiTag, FiTrendingDown, FiTrendingUp } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useData } from '../../context/DataContext';

const PRESET_COLORS = [
  '#6366f1','#ec4899','#f59e0b','#10b981',
  '#3b82f6','#ef4444','#8b5cf6','#06b6d4',
  '#64748b','#f97316','#84cc16','#e11d48',
];

const BLANK = { name: '', icon: 'box', type: 'expense', color: '#6366f1' };

// Helper to render category icon
const renderCategoryIcon = (iconName) => {
  if (!iconName || iconName === 'box') return <FiBox style={{ width: '1.2rem', height: '1.2rem' }} />;
  // If it's an emoji, render it as text
  if (/\p{Emoji}/u.test(iconName)) return <span style={{ fontSize: '1.2rem' }}>{iconName}</span>;
  return <FiBox style={{ width: '1.2rem', height: '1.2rem' }} />;
};

const SearchIcon = () => <FiSearch style={{ width: '15px', height: '15px' }} />;
const EditIcon = () => <FiEdit2 style={{ width: '13px', height: '13px' }} />;
const TrashIcon = () => <FiTrash2 style={{ width: '13px', height: '13px' }} />;
const PlusIcon = () => <FiPlus style={{ width: '15px', height: '15px' }} />;

/* ── Modal ── */
const CatModal = ({ cat, onClose, onSave }) => {
  const [form, setForm] = useState(cat ? { name: cat.name, icon: cat.icon, type: cat.type, color: cat.color } : BLANK);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Category name is required'); return; }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch {
      toast.error('Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <span className="modal-title">{cat ? 'Edit Category' : 'Add Category'}</span>
          <button className="modal-close" onClick={onClose}><FiX style={{ width: '18px', height: '18px' }} /></button>
        </div>
        <div className="modal-form">
          <div className="modal-field">
            <label className="modal-label">Category Name</label>
            <input className="modal-input" placeholder="e.g. Food & Dining" value={form.name}
              onChange={(e) => set('name', e.target.value)} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
            {/* <div className="modal-field">
              <label className="modal-label">Icon (emoji or 'box')</label>
              <input className="modal-input" placeholder="box" value={form.icon}
                onChange={(e) => set('icon', e.target.value)} style={{ fontSize: '1.2rem' }} />
            </div> */}
            <div className="modal-field">
              <label className="modal-label">Type</label>
              <select className="modal-select" value={form.type} onChange={(e) => set('type', e.target.value)}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
          </div>
          <div className="modal-field">
            <label className="modal-label">Color</label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
              {PRESET_COLORS.map((c) => (
                <button key={c} onClick={() => set('color', c)} style={{
                  width: 28, height: 28, borderRadius: '50%', background: c, border: 'none',
                  cursor: 'pointer', outline: form.color === c ? `3px solid ${c}` : 'none',
                  outlineOffset: 2, transform: form.color === c ? 'scale(1.15)' : 'scale(1)',
                  transition: 'transform 0.15s',
                }} />
              ))}
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn-modal-cancel" onClick={onClose}>Cancel</button>
            <button className="btn-modal-save" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : cat ? 'Save Changes' : 'Add Category'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Categories ── */
const Categories = () => {
  const { categories, categoryTxCounts, addCategory, updateCategory, deleteCategory } = useData();
  const [search, setSearch]   = useState('');
  const [typeFilter, setType] = useState('all');
  const [modalOpen, setModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const filtered = categories.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchType   = typeFilter === 'all' || c.type === typeFilter;
    return matchSearch && matchType;
  });

  const handleSave = async (form) => {
    if (editing) {
      await updateCategory(editing.id, form);
      toast.success('Category updated');
    } else {
      await addCategory(form);
      toast.success('Category added');
    }
    setEditing(null);
  };

  const handleDelete = async (id) => {
    try {
      await deleteCategory(id);
      toast.success('Category deleted');
    } catch {
      toast.error('Failed to delete category');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Categories</h2>
          <p>Manage expense and income categories</p>
        </div>
        <button className="btn-primary-action" onClick={() => { setEditing(null); setModal(true); }}>
          <PlusIcon /> Add Category
        </button>
      </div>

      {/* Summary stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Categories', value: categories.length, color: '#6366f1', bg: 'rgba(99,102,241,0.12)', icon: <FiTag style={{ width: 18, height: 18 }} /> },
          { label: 'Expense', value: categories.filter(c => c.type === 'expense').length, color: '#ef4444', bg: 'rgba(239,68,68,0.12)', icon: <FiTrendingDown style={{ width: 18, height: 18 }} /> },
          { label: 'Income', value: categories.filter(c => c.type === 'income').length, color: '#10b981', bg: 'rgba(16,185,129,0.12)', icon: <FiTrendingUp style={{ width: 18, height: 18 }} /> },
        ].map((s) => (
          <div key={s.label} style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 16, padding: '1.25rem', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>{s.label}</span>
              <span style={{ width: 36, height: 36, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color }}>{s.icon}</span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-input-wrap">
          <SearchIcon />
          <input placeholder="Search categories…" value={search}
            onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={typeFilter} onChange={(e) => setType(e.target.value)}>
          <option value="all">All Types</option>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </div>

      {/* Table */}
      <div className="master-card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FiBox style={{ width: '3rem', height: '3rem' }} /></div>
            <p>{categories.length === 0 ? 'No categories yet. Add one to get started.' : 'No categories match your search.'}</p>
          </div>
        ) : (
          <table className="master-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Type</th>
                <th>Color</th>
                <th>Transactions</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <div className="item-with-icon">
                      <div className="item-icon-box" style={{ background: cat.color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', color: cat.color }}>
                        {renderCategoryIcon(cat.icon)}
                      </div>
                      <div className="item-name">{cat.name}</div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${cat.type}`}>
                      {cat.type === 'expense' ? '↓ Expense' : '↑ Income'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ background: cat.color, width: 14, height: 14, borderRadius: 4 }} />
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                        {cat.color}
                      </span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    {categoryTxCounts[cat.name] || 0} transactions
                  </td>
                  <td>
                    <div className="action-btns" style={{ justifyContent: 'center' }}>
                      <button className="action-btn edit" onClick={() => { setEditing(cat); setModal(true); }} title="Edit"><EditIcon /></button>
                      <button className="action-btn delete" onClick={() => handleDelete(cat.id)} title="Delete"><TrashIcon /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <CatModal
          cat={editing}
          onClose={() => { setModal(false); setEditing(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default Categories;

import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth }  from '../context/AuthContext';

const SlurryManagementTable = () => {
    const { isAdmin, isHirayaStaff, user } = useAuth();

    const [tableData,     setTableData]     = useState([]);
    const [filterPeriod,  setFilterPeriod]  = useState('Weekly');
    const [loading,       setLoading]       = useState(true);
    const [error,         setError]         = useState(null);
    const [newWeight,     setNewWeight]     = useState('');
    const [isAdding,      setIsAdding]      = useState(false);
    const [editValues,    setEditValues]    = useState({});  // { batchID: value }
    const [savingRow,     setSavingRow]     = useState(null);

    // Edit history modal
    const [historyModal,   setHistoryModal]   = useState(null);
    const [historyData,    setHistoryData]    = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);

    const isWithin24hrs = (createdAt) =>
        (new Date() - new Date(createdAt)) < 24 * 60 * 60 * 1000;

    const canAdd    = isAdmin || isHirayaStaff;
    const canDelete = isAdmin;

    // --- Fetch ---
    const fetchSlurryData = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('slurrylog')
            .select('log_id, created_at, weight')
            .order('created_at', { ascending: false });
        if (error) { setError("Failed to load table data."); }
        else {
            const rows = data.map(item => ({
                batchID:      item.log_id,
                inputDate:    new Date(item.created_at).toLocaleString(),
                createdAt:    item.created_at,
                weightVolume: item.weight,
            }));
            setTableData(rows);
            // Init editValues with current weights
            const ev = {};
            rows.forEach(r => { ev[r.batchID] = r.weightVolume; });
            setEditValues(ev);
        }
        setLoading(false);
    };

    useEffect(() => { fetchSlurryData(); }, [filterPeriod]);

    // --- Fetch edit history ---
    const openHistory = async (logId, inputDate) => {
        setHistoryModal({ logId, inputDate });
        setHistoryLoading(true);
        const { data, error } = await supabase
            .from('slurrylog_edits')
            .select('edit_id, edited_by, edited_at, old_weight, new_weight')
            .eq('log_id', logId)
            .order('edited_at', { ascending: false });
        setHistoryData(error ? [] : data);
        setHistoryLoading(false);
    };

    // --- Save edit with history ---
    const handleSaveEdit = async (item) => {
        const newVal  = parseFloat(editValues[item.batchID]);
        const oldVal  = parseFloat(item.weightVolume);

        if (isNaN(newVal)) { alert("Please enter a valid number."); return; }
        if (newVal === oldVal) { alert("No changes made."); return; }

        if (isHirayaStaff && !isWithin24hrs(item.createdAt)) {
            alert("You can only edit entries within 24 hours of logging.");
            return;
        }

        setSavingRow(item.batchID);

        // 1. Update weight
        const { error: updateErr } = await supabase
            .from('slurrylog')
            .update({ weight: newVal })
            .eq('log_id', item.batchID);

        if (updateErr) {
            alert("Failed to save: " + updateErr.message);
            setSavingRow(null);
            return;
        }

        // 2. Record edit history
        const { error: histErr } = await supabase
            .from('slurrylog_edits')
            .insert([{
                log_id:     item.batchID,
                edited_by:  user?.name || 'Unknown',
                old_weight: oldVal,
                new_weight: newVal,
            }]);

        if (histErr) {
            console.error("History insert failed:", histErr.message);
            alert("Weight saved but history not recorded: " + histErr.message);
        }

        setSavingRow(null);
        fetchSlurryData();
    };

    // --- Add batch ---
    const handleAddBatch = async () => {
        if (!canAdd || !newWeight) { alert("Please enter a Weight."); return; }
        setIsAdding(true);
        const { error } = await supabase
            .from('slurrylog')
            .insert([{ digester_id: 'D-01', created_at: new Date().toISOString(), weight: parseFloat(newWeight) }]);
        if (error) alert("Failed to add new batch.");
        else { setNewWeight(''); fetchSlurryData(); }
        setIsAdding(false);
    };

    // --- Delete ---
    const handleDeleteBatch = async (batchID) => {
        if (!isAdmin || !window.confirm("Delete this batch?")) return;
        const { error } = await supabase.from('slurrylog').delete().eq('log_id', batchID);
        if (error) alert("Failed to delete batch.");
        else fetchSlurryData();
    };

    const roleBadge = isAdmin
        ? { bg: 'rgba(108,142,62,0.3)',  color: '#8fb050', border: '#6C8E3E', text: '🔑 Admin — Full Access' }
        : isHirayaStaff
        ? { bg: 'rgba(74,150,220,0.2)',  color: '#7ec8f0', border: '#5aabdd', text: '👷 Hiraya Staff' }
        : { bg: 'rgba(200,160,60,0.25)', color: '#d4a84b', border: '#c9a245', text: '👁 View Only — Slurry input restricted to Admin' };

    const fmt = (ts) => new Date(ts).toLocaleString('en-PH', {
        month: 'short', day: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true,
    });

    return (
        <div style={{ backgroundColor: "#23320F", borderRadius: 8, padding: 30, maxWidth: '100%', margin: '20px 0' }}>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25, flexWrap: 'wrap', gap: 12 }}>
                <div>
                    <h2 style={{ fontSize: 24, fontWeight: 'bold', margin: '0 0 4px', color: 'white' }}>Slurry Management Table</h2>
                    <span style={{ display: 'inline-block', background: roleBadge.bg, color: roleBadge.color, border: `1px solid ${roleBadge.border}`, borderRadius: 12, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>
                        {roleBadge.text}
                    </span>
                </div>
                <select value={filterPeriod} onChange={e => setFilterPeriod(e.target.value)}
                    style={{ padding: '8px 15px', borderRadius: 6, backgroundColor: '#6C8E3E', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Yearly">Yearly</option>
                </select>
            </div>

            {/* Add form */}
            {canAdd ? (
                <div style={{ backgroundColor: '#F0F0F0', padding: 15, borderRadius: 8, marginBottom: 20, display: 'flex', gap: 15, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        <label style={{ fontSize: 12, fontWeight: 'bold', color: '#333' }}>Weight (kg):</label>
                        <input type="number" value={newWeight} onChange={e => setNewWeight(e.target.value)} placeholder="e.g. 50"
                            style={{ padding: 8, borderRadius: 4, border: '1px solid #ccc' }} />
                    </div>
                    <button onClick={handleAddBatch} disabled={isAdding}
                        style={{ padding: '8px 20px', backgroundColor: '#6C8E3E', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 'bold', height: 35 }}>
                        {isAdding ? 'Adding...' : '+ Add Batch'}
                    </button>
                    {isHirayaStaff && <span style={{ fontSize: 11, color: '#7ec8f0', alignSelf: 'center' }}>⏱ Editable within 24hrs of logging.</span>}
                </div>
            ) : (
                <div style={{ backgroundColor: 'rgba(229,193,106,0.12)', border: '1px solid rgba(229,193,106,0.35)', borderRadius: 8, padding: '12px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 18 }}>🔒</span>
                    <p style={{ color: '#d4a84b', fontSize: 13, margin: 0 }}>
                        <strong>Slurry input is restricted to Admin accounts.</strong> You can view and filter existing entries below.
                    </p>
                </div>
            )}

            {loading && <div style={{ color: "#6C8E3E", textAlign: 'center', padding: 20, backgroundColor: 'white' }}>Loading...</div>}
            {error   && <div style={{ color: "red", textAlign: 'center', padding: 20, backgroundColor: 'white' }}>{error}</div>}

            {!loading && !error && (
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14, minWidth: 400 }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #E0E0E0', color: 'white', fontWeight: 500 }}>
                                <th style={{ padding: '12px 10px' }}>Input Date</th>
                                <th style={{ padding: '12px 10px' }}>Weight (kg)</th>
                                {(isAdmin || isHirayaStaff) && <th style={{ padding: '12px 10px', textAlign: 'center' }}>Save Edit</th>}
                                {isAdmin && <th style={{ padding: '12px 10px', textAlign: 'center' }}>History</th>}
                                {isAdmin && <th style={{ padding: '12px 10px', textAlign: 'center' }}>Del</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {tableData.length === 0 ? (
                                <tr><td colSpan={5} style={{ padding: 20, textAlign: 'center', backgroundColor: 'white', color: '#666' }}>No records found.</td></tr>
                            ) : tableData.map(item => {
                                const editable    = isAdmin || (isHirayaStaff && isWithin24hrs(item.createdAt));
                                const hasChanged  = parseFloat(editValues[item.batchID]) !== parseFloat(item.weightVolume);
                                const isSaving    = savingRow === item.batchID;

                                return (
                                    <tr key={item.batchID} style={{ borderBottom: '1px solid #F0F0F0', backgroundColor: '#FFFFFF' }}>
                                        {/* Date */}
                                        <td style={{ padding: '15px 10px', color: '#333' }}>
                                            {item.inputDate}
                                            {isHirayaStaff && isWithin24hrs(item.createdAt) && (
                                                <span style={{ marginLeft: 8, fontSize: 10, color: '#5aabdd', background: 'rgba(74,150,220,0.1)', padding: '1px 6px', borderRadius: 8 }}>editable</span>
                                            )}
                                        </td>

                                        {/* Weight input */}
                                        <td style={{ padding: '10px' }}>
                                            {editable ? (
                                                <input
                                                    type="number"
                                                    value={editValues[item.batchID] ?? item.weightVolume}
                                                    onChange={e => setEditValues(prev => ({ ...prev, [item.batchID]: e.target.value }))}
                                                    style={{
                                                        width: 80, padding: 5, borderRadius: 4, textAlign: 'center',
                                                        border: hasChanged ? '2px solid #f59e0b' : '1px solid #ccc',
                                                        background: hasChanged ? '#fffbeb' : '#fff',
                                                    }}
                                                />
                                            ) : (
                                                <span style={{ color: '#333' }}>{item.weightVolume}</span>
                                            )}
                                        </td>

                                        {/* Save Edit button */}
                                        {(isAdmin || isHirayaStaff) && (
                                            <td style={{ padding: '10px', textAlign: 'center' }}>
                                                {editable ? (
                                                    <button
                                                        onClick={() => handleSaveEdit(item)}
                                                        disabled={isSaving || !hasChanged}
                                                        style={{
                                                            padding: '5px 12px', borderRadius: 6, border: 'none',
                                                            background: hasChanged ? '#6C8E3E' : '#ccc',
                                                            color: 'white', fontSize: 11, fontWeight: 700,
                                                            cursor: hasChanged ? 'pointer' : 'not-allowed',
                                                            whiteSpace: 'nowrap',
                                                        }}
                                                    >
                                                        {isSaving ? '⏳ Saving...' : '✓ Update'}
                                                    </button>
                                                ) : (
                                                    <span style={{ color: '#aaa', fontSize: 12 }}>🔒</span>
                                                )}
                                            </td>
                                        )}

                                        {/* History button — Admin only */}
                                        {isAdmin && (
                                            <td style={{ padding: '10px', textAlign: 'center' }}>
                                                <button onClick={() => openHistory(item.batchID, item.inputDate)}
                                                    style={{ fontSize: 11, padding: '4px 10px', borderRadius: 6, cursor: 'pointer', background: 'rgba(108,142,62,0.15)', border: '1px solid rgba(108,142,62,0.4)', color: '#6C8E3E', fontWeight: 600 }}>
                                                    📋 History
                                                </button>
                                            </td>
                                        )}

                                        {/* Delete — Admin only */}
                                        {isAdmin && (
                                            <td style={{ padding: '15px 10px', textAlign: 'center' }}>
                                                <button onClick={() => handleDeleteBatch(item.batchID)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>🗑️</button>
                                            </td>
                                        )}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Edit History Modal */}
            {historyModal && (
                <div onClick={() => setHistoryModal(null)} style={{ position: 'fixed', inset: 0, zIndex: 999, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div onClick={e => e.stopPropagation()} style={{ background: '#1a2e0f', borderRadius: 14, padding: '1.5rem', width: '100%', maxWidth: 560, border: '1px solid rgba(108,142,62,0.35)', boxShadow: '0 24px 60px rgba(0,0,0,0.5)', maxHeight: '80vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <div>
                                <h3 style={{ color: '#8fb050', margin: 0, fontSize: 16, fontWeight: 700 }}>📋 Edit History</h3>
                                <div style={{ color: '#555', fontSize: 11, marginTop: 3 }}>Batch logged: {historyModal.inputDate}</div>
                            </div>
                            <button onClick={() => setHistoryModal(null)} style={{ background: 'none', border: 'none', color: '#666', fontSize: 20, cursor: 'pointer' }}>✕</button>
                        </div>

                        {historyLoading ? (
                            <div style={{ textAlign: 'center', color: '#555', padding: '2rem' }}>Loading history…</div>
                        ) : historyData.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '2rem' }}>
                                <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
                                <div style={{ color: '#555', fontSize: 13 }}>No edits recorded for this entry.</div>
                            </div>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid rgba(108,142,62,0.25)' }}>
                                        {['Edited By', 'Date & Time', 'Old (kg)', 'New (kg)'].map(h => (
                                            <th key={h} style={{ padding: '8px 10px', color: '#5a7a30', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', textAlign: 'left' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {historyData.map((edit, i) => (
                                        <tr key={edit.edit_id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'transparent' }}>
                                            <td style={{ padding: '10px', color: '#c5e87a', fontWeight: 600 }}>{edit.edited_by}</td>
                                            <td style={{ padding: '10px', color: '#777', fontSize: 11 }}>{fmt(edit.edited_at)}</td>
                                            <td style={{ padding: '10px', color: '#f87171', fontFamily: 'monospace' }}>{edit.old_weight} kg</td>
                                            <td style={{ padding: '10px', color: '#4ade80', fontFamily: 'monospace' }}>{edit.new_weight} kg</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SlurryManagementTable;
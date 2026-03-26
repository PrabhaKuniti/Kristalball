import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableHead, TableRow, Button, Dialog, DialogTitle, DialogContent, TextField, MenuItem, DialogActions } from '@mui/material';
import api from '../api';

const Purchases = ({ user }) => {
  const [purchases, setPurchases] = useState([]);
  const [open, setOpen] = useState(false);
  const [newPurchase, setNewPurchase] = useState({ date: new Date().toISOString().split('T')[0], equipment_type: '', base: user.role !== 'Admin' ? user.base : '', quantity: '' });
  const [filters, setFilters] = useState({ date: '', equipment_type: '' });
  
  const [bases, setBases] = useState([]);
  const [equipTypes, setEquipTypes] = useState([]);

  useEffect(() => {
    fetchOptions();
    fetchPurchases();
  }, [filters]);

  const fetchOptions = async () => {
    try {
      const [basesRes, equipRes] = await Promise.all([api.get('/bases'), api.get('/bases/equipment')]);
      setBases(basesRes.data);
      setEquipTypes(equipRes.data);
    } catch (err) { console.error(err); }
  };

  const fetchPurchases = async () => {
    try {
      const qs = new URLSearchParams(filters).toString();
      const { data } = await api.get(`/purchases?${qs}`);
      setPurchases(data);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async () => {
    try {
      await api.post('/purchases', newPurchase);
      setOpen(false);
      setNewPurchase({ date: new Date().toISOString().split('T')[0], equipment_type: '', base: user.role !== 'Admin' ? user.base : '', quantity: '' });
      fetchPurchases();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record purchase');
    }
  };

  return (
    <Box sx={{ p: 4 }}>
      <Box display="flex" justifyContent="space-between" mb={4}>
        <Typography variant="h4" fontWeight="bold">Purchases</Typography>
        <Button variant="contained" color="secondary" onClick={() => setOpen(true)}>Record Purchase</Button>
      </Box>

      <Paper sx={{ p: 3, mb: 4, display: 'flex', gap: 3 }}>
        <TextField type="date" label="Date Filter" InputLabelProps={{ shrink: true }} value={filters.date} onChange={(e) => setFilters({...filters, date: e.target.value})} />
        <TextField select label="Equipment Type" value={filters.equipment_type} onChange={(e) => setFilters({...filters, equipment_type: e.target.value})} sx={{ minWidth: 200 }}>
          <MenuItem value="">All Types</MenuItem>
          {equipTypes.map(eq => <MenuItem key={eq} value={eq}>{eq}</MenuItem>)}
        </TextField>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><b>Date</b></TableCell>
              <TableCell><b>Equipment Type</b></TableCell>
              <TableCell><b>Base</b></TableCell>
              <TableCell align="right"><b>Quantity</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {purchases.map(p => (
              <TableRow key={p.id}>
                <TableCell>{p.date}</TableCell>
                <TableCell>{p.equipment_type}</TableCell>
                <TableCell>{p.base}</TableCell>
                <TableCell align="right">{p.quantity}</TableCell>
              </TableRow>
            ))}
            {purchases.length === 0 && <TableRow><TableCell colSpan={4} align="center">No purchases found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Record New Purchase</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 400, mt: 2 }}>
          <TextField type="date" label="Date" InputLabelProps={{ shrink: true }} value={newPurchase.date} onChange={(e) => setNewPurchase({...newPurchase, date: e.target.value})} />
          <TextField select label="Base" value={newPurchase.base} onChange={(e) => setNewPurchase({...newPurchase, base: e.target.value})} disabled={user.role !== 'Admin'}>
            {user.role === 'Admin' ? bases.map(b => <MenuItem key={b} value={b}>{b}</MenuItem>) : <MenuItem value={user.base}>{user.base}</MenuItem>}
          </TextField>
          <TextField label="Equipment Type (e.g. M4 Rifle)" value={newPurchase.equipment_type} onChange={(e) => setNewPurchase({...newPurchase, equipment_type: e.target.value})} />
          <TextField type="number" label="Quantity" value={newPurchase.quantity} onChange={(e) => setNewPurchase({...newPurchase, quantity: e.target.value})} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>Submit</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Purchases;

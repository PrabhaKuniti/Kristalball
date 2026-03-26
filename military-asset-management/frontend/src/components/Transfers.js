import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableHead, TableRow, Button, Dialog, DialogTitle, DialogContent, TextField, MenuItem, DialogActions } from '@mui/material';
import api from '../api';

const Transfers = ({ user }) => {
  const [transfers, setTransfers] = useState([]);
  const [open, setOpen] = useState(false);
  const [newTransfer, setNewTransfer] = useState({ date: new Date().toISOString().split('T')[0], equipment_type: '', from_base: user.role !== 'Admin' ? user.base : '', to_base: '', quantity: '' });
  
  const [bases, setBases] = useState([]);

  useEffect(() => {
    fetchOptions();
    fetchTransfers();
  }, []);

  const fetchOptions = async () => {
    try {
      const { data } = await api.get('/bases');
      setBases(data);
    } catch (err) { console.error(err); }
  };

  const fetchTransfers = async () => {
    try {
      const { data } = await api.get('/transfers');
      setTransfers(data);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async () => {
    try {
      await api.post('/transfers', newTransfer);
      setOpen(false);
      setNewTransfer({ date: new Date().toISOString().split('T')[0], equipment_type: '', from_base: user.role !== 'Admin' ? user.base : '', to_base: '', quantity: '' });
      fetchTransfers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record transfer');
    }
  };

  return (
    <Box sx={{ p: 4 }}>
      <Box display="flex" justifyContent="space-between" mb={4}>
        <Typography variant="h4" fontWeight="bold">Transfers</Typography>
        <Button variant="contained" color="secondary" onClick={() => setOpen(true)}>Record Transfer</Button>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><b>Date/Time</b></TableCell>
              <TableCell><b>Equipment Type</b></TableCell>
              <TableCell><b>From Base</b></TableCell>
              <TableCell><b>To Base</b></TableCell>
              <TableCell align="right"><b>Quantity</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {transfers.map(t => (
              <TableRow key={t.id}>
                <TableCell>{new Date(t.timestamp).toLocaleString()}</TableCell>
                <TableCell>{t.equipment_type}</TableCell>
                <TableCell>{t.from_base}</TableCell>
                <TableCell>{t.to_base}</TableCell>
                <TableCell align="right">{t.quantity}</TableCell>
              </TableRow>
            ))}
            {transfers.length === 0 && <TableRow><TableCell colSpan={5} align="center">No transfers found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Record New Transfer</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 400, mt: 2 }}>
          <TextField type="date" label="Date" InputLabelProps={{ shrink: true }} value={newTransfer.date} onChange={(e) => setNewTransfer({...newTransfer, date: e.target.value})} />
          <TextField select label="From Base" value={newTransfer.from_base} onChange={(e) => setNewTransfer({...newTransfer, from_base: e.target.value})} disabled={user.role !== 'Admin'}>
            {user.role === 'Admin' ? bases.map(b => <MenuItem key={b} value={b}>{b}</MenuItem>) : <MenuItem value={user.base}>{user.base}</MenuItem>}
          </TextField>
          <TextField label="Equipment Type" value={newTransfer.equipment_type} onChange={(e) => setNewTransfer({...newTransfer, equipment_type: e.target.value})} />
          <TextField label="To Base" value={newTransfer.to_base} onChange={(e) => setNewTransfer({...newTransfer, to_base: e.target.value})} />
          <TextField type="number" label="Quantity" value={newTransfer.quantity} onChange={(e) => setNewTransfer({...newTransfer, quantity: e.target.value})} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>Submit</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Transfers;

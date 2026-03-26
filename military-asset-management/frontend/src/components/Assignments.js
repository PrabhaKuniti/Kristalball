import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableHead, TableRow, Button, Dialog, DialogTitle, DialogContent, TextField, MenuItem, DialogActions } from '@mui/material';
import api from '../api';

const Assignments = ({ user }) => {
  const [assignments, setAssignments] = useState([]);
  const [open, setOpen] = useState(false);
  const [newAssignment, setNewAssignment] = useState({ date: new Date().toISOString().split('T')[0], equipment_type: '', base: user.role !== 'Admin' ? user.base : '', assigned_to: '', quantity: '', status: 'Assigned' });
  
  const [bases, setBases] = useState([]);

  useEffect(() => {
    fetchOptions();
    fetchAssignments();
  }, []);

  const fetchOptions = async () => {
    try {
      const { data } = await api.get('/bases');
      setBases(data);
    } catch (err) { console.error(err); }
  };

  const fetchAssignments = async () => {
    try {
      const { data } = await api.get('/assignments');
      setAssignments(data);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async () => {
    if (!newAssignment.assigned_to && newAssignment.status !== 'Expended') {
      alert("Please provide the assignee name.");
      return;
    }
    try {
      await api.post('/assignments', {...newAssignment, assigned_to: newAssignment.assigned_to || 'N/A'});
      setOpen(false);
      setNewAssignment({ date: new Date().toISOString().split('T')[0], equipment_type: '', base: user.role !== 'Admin' ? user.base : '', assigned_to: '', quantity: '', status: 'Assigned' });
      fetchAssignments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record assignment/expenditure');
    }
  };

  return (
    <Box sx={{ p: 4 }}>
      <Box display="flex" justifyContent="space-between" mb={4}>
        <Typography variant="h4" fontWeight="bold">Assignments & Expenditures</Typography>
        <Button variant="contained" color="secondary" onClick={() => setOpen(true)}>Record</Button>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><b>Date</b></TableCell>
              <TableCell><b>Equipment Type</b></TableCell>
              <TableCell><b>Base</b></TableCell>
              <TableCell><b>Status</b></TableCell>
              <TableCell><b>Personnel</b></TableCell>
              <TableCell align="right"><b>Quantity</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {assignments.map(a => (
              <TableRow key={a.id}>
                <TableCell>{a.date}</TableCell>
                <TableCell>{a.equipment_type}</TableCell>
                <TableCell>{a.base}</TableCell>
                <TableCell sx={{ color: a.status === 'Expended' ? 'error.main' : 'info.main', fontWeight: 'bold' }}>{a.status}</TableCell>
                <TableCell>{a.assigned_to}</TableCell>
                <TableCell align="right">{a.quantity}</TableCell>
              </TableRow>
            ))}
            {assignments.length === 0 && <TableRow><TableCell colSpan={6} align="center">No assignments found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Record Assignment or Expenditure</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 400, mt: 2 }}>
          <TextField select label="Action Type" value={newAssignment.status} onChange={(e) => setNewAssignment({...newAssignment, status: e.target.value})}>
            <MenuItem value="Assigned">Assign to Personnel</MenuItem>
            <MenuItem value="Expended">Record as Expended</MenuItem>
          </TextField>
          <TextField type="date" label="Date" InputLabelProps={{ shrink: true }} value={newAssignment.date} onChange={(e) => setNewAssignment({...newAssignment, date: e.target.value})} />
          <TextField select label="Base" value={newAssignment.base} onChange={(e) => setNewAssignment({...newAssignment, base: e.target.value})} disabled={user.role !== 'Admin'}>
            {user.role === 'Admin' ? bases.map(b => <MenuItem key={b} value={b}>{b}</MenuItem>) : <MenuItem value={user.base}>{user.base}</MenuItem>}
          </TextField>
          <TextField label="Equipment Type" value={newAssignment.equipment_type} onChange={(e) => setNewAssignment({...newAssignment, equipment_type: e.target.value})} />
          {newAssignment.status === 'Assigned' && (
            <TextField label="Assigned Personnel" value={newAssignment.assigned_to} onChange={(e) => setNewAssignment({...newAssignment, assigned_to: e.target.value})} />
          )}
          <TextField type="number" label="Quantity" value={newAssignment.quantity} onChange={(e) => setNewAssignment({...newAssignment, quantity: e.target.value})} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>Submit</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Assignments;

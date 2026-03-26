import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Grid, TextField, MenuItem, Table, TableBody, TableCell, TableHead, TableRow, Dialog, DialogTitle, DialogContent } from '@mui/material';
import api from '../api';

const Dashboard = ({ user }) => {
  const [data, setData] = useState([]);
  const [bases, setBases] = useState([]);
  const [equipTypes, setEquipTypes] = useState([]);
  
  const [filters, setFilters] = useState({
    date: '',
    base: user.role !== 'Admin' ? user.base : '',
    equipment_type: ''
  });

  const [popupData, setPopupData] = useState(null);

  useEffect(() => {
    fetchFilters();
    fetchData();
  }, [filters]);

  const fetchFilters = async () => {
    try {
      const [basesRes, equipRes] = await Promise.all([
        api.get('/bases'),
        api.get('/bases/equipment')
      ]);
      setBases(basesRes.data);
      setEquipTypes(equipRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchData = async () => {
    try {
      const qs = new URLSearchParams(filters).toString();
      const res = await api.get(`/dashboard?${qs}`);
      setData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const openPopup = (row) => {
    setPopupData(row);
  };

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" mb={4} fontWeight="bold">Asset Dashboard</Typography>
      
      <Paper sx={{ p: 3, mb: 4, display: 'flex', gap: 3 }}>
        <TextField
          type="date"
          label="Date Filter"
          name="date"
          InputLabelProps={{ shrink: true }}
          value={filters.date}
          onChange={handleFilterChange}
        />
        {user.role === 'Admin' && (
          <TextField
            select
            label="Base Filter"
            name="base"
            value={filters.base}
            onChange={handleFilterChange}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">All Bases</MenuItem>
            {bases.map(b => <MenuItem key={b} value={b}>{b}</MenuItem>)}
          </TextField>
        )}
        <TextField
          select
          label="Equipment Type"
          name="equipment_type"
          value={filters.equipment_type}
          onChange={handleFilterChange}
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="">All Types</MenuItem>
          {equipTypes.map(eq => <MenuItem key={eq} value={eq}>{eq}</MenuItem>)}
        </TextField>
      </Paper>

      <Paper sx={{ overflowX: 'auto', p: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><b>Base</b></TableCell>
              <TableCell><b>Equipment Type</b></TableCell>
              <TableCell align="right"><b>Opening Balance</b></TableCell>
              <TableCell align="right"><b>Net Movement (Clickable)</b></TableCell>
              <TableCell align="right"><b>Assigned</b></TableCell>
              <TableCell align="right"><b>Expended</b></TableCell>
              <TableCell align="right"><b>Closing Balance</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((row, idx) => (
              <TableRow key={idx}>
                <TableCell>{row.base}</TableCell>
                <TableCell>{row.equipment_type}</TableCell>
                <TableCell align="right">{row.opening_balance}</TableCell>
                <TableCell align="right" 
                  onClick={() => openPopup(row)}
                  sx={{ cursor: 'pointer', color: 'primary.main', textDecoration: 'underline' }}
                >
                  {row.net_movement > 0 ? '+' : ''}{row.net_movement}
                </TableCell>
                <TableCell align="right">{row.assigned}</TableCell>
                <TableCell align="right">{row.expended}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>{row.closing_balance}</TableCell>
              </TableRow>
            ))}
            {data.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center">No data found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={!!popupData} onClose={() => setPopupData(null)}>
        <DialogTitle>Net Movement Breakdown</DialogTitle>
        <DialogContent dividers>
            {popupData && (
              <Box sx={{ minWidth: 300, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Typography><b>Base:</b> {popupData.base}</Typography>
                <Typography><b>Equipment:</b> {popupData.equipment_type}</Typography>
                <hr style={{ width: '100%', borderColor: '#333' }} />
                <Typography color="success.main"><b>+ Purchases:</b> {popupData.purchases}</Typography>
                <Typography color="info.main"><b>+ Transfers In:</b> {popupData.transfers_in}</Typography>
                <Typography color="error.main"><b>- Transfers Out:</b> {popupData.transfers_out}</Typography>
                <hr style={{ width: '100%', borderColor: '#333' }} />
                <Typography variant="h6"><b>Net Movement:</b> {popupData.net_movement}</Typography>
              </Box>
            )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default Dashboard;

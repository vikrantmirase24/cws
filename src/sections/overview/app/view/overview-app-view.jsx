import { Icon } from '@iconify/react';
import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { LoadingScreen } from 'src/components/loading-screen';

export function OverviewAppView(sx, ...other) {
  const [loanData, setLoanData] = useState([]);
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchLoanData = async () => {
    setLoading(true);
    try {
      const stored = sessionStorage.getItem('username') || '';
      const username = stored.replace(/"/g, '').trim();
      if (!username) {
        throw new Error('No username found in sessionStorage.');
      }

      const response = await axiosInstance.post(endpoints.auth.profileget, { username });
      const profiles = response?.data?.profiles || [];
      setLoanData(profiles);
      setUserName(profiles[0]?.customer_name || 'User');

      setErrorMsg('');
    } catch (error) {
      setErrorMsg('Unable To Find Customer');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoanData();
  }, []);

  if (loading) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        height="100vh"
      >
        <Typography variant="h6" sx={{ mb: 2 }}>
          Please wait, customer data is loading...
        </Typography>
        <LoadingScreen />
      </Box>
    );
  }

  function formatName(fullName) {
    if (!fullName) return '';
    const parts = fullName.trim().split(/\s+/);
    const firstName = parts[0];
    const lastName = parts.length > 1 ? `${parts[1].slice(0, 2)}...` : '';
    return `${firstName} ${lastName}`;
  }

  return (
    <DashboardContent maxWidth="xl">
      {!!errorMsg && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <LoadingButton
              variant="outlined"
              size="small"
              onClick={fetchLoanData}
              loading={loading}
              sx={{ minWidth: 40, px: 1 }}
            >
              {!loading && (
                <Box display="flex" alignItems="center" gap={1}>
                  <Icon icon="mdi:reload" width="20" height="20" />
                  <Typography variant="button">Retry</Typography>
                </Box>
              )}
            </LoadingButton>
          }
        >
          {errorMsg}
        </Alert>
      )}

      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb={2}>
        <Typography variant="h5" fontWeight="bold">
          Welcome Back, {userName || 'User'}
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {loanData.map((loan, index) => (
          <Grid xs={12} md={4} key={index}>
            <Card
              sx={{ borderRadius: 2, p: 3, width: 1, ...sx, }}>
              <Button
                href={paths.dashboard.lan_details}
                variant="contained"
                color="primary"
                size="small"
                sx={{ position: 'absolute', top: 8, right: 8, zIndex: 9, fontSize: '0.75rem', padding: '4px 8px', minWidth: 'auto', }}>
                <Icon
                  icon="solar:eye-bold"
                  width="20"
                  height="20"
                  onClick={() => {
                    sessionStorage.setItem('user', loan.loan_id);
                    window.location.href = paths.dashboard.lan_details;
                  }}
                />
              </Button>

              <Box sx={{ mb: 1.5, typography: 'subtitle2', opacity: 0.48 }}>Loan ID</Box>

              <Box sx={{ gap: 1, display: 'flex', alignItems: 'center' }}>
                <Box component="span" sx={{ typography: 'h5' }}>
                  {loan.loan_id || 'No LAN'}
                </Box>
              </Box>

              <Box sx={{ gap: 5, display: 'flex', typography: 'subtitle1' }}>
                <div>
                  <Box sx={{ mb: 1, opacity: 0.48, typography: 'caption' }}>Account Holder</Box>
                  <Box component="span">{formatName(loan.customer_name)}</Box>
                </div>
                <div>
                  <Box sx={{ mb: 1, opacity: 0.48, typography: 'caption' }}>Date of Birth</Box>
                  <Box component="span" sx={{ textTransform: 'uppercase' }}>
                    {loan.dob}
                  </Box>
                </div>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </DashboardContent>
  );
}

import React, { useState, useEffect } from 'react';

import { LoadingButton } from '@mui/lab';
import CardHeader from '@mui/material/CardHeader';
import { Box, Card, Grid, Stack, Alert, Typography, CircularProgress } from '@mui/material';

import { paths } from 'src/routes/paths';

import axios, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { Form } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { useData } from 'src/auth/context/initialState';

export function LanDetailsView() {
  const [loanDetails, setLoanDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const loan_id = sessionStorage.getItem('user')?.replace(/^"|"$/g, '');
  const { dispatch } = useData();
  const [loadingKfs, setLoadingKfs] = useState(false);
  const [loadingWelcome, setLoadingWelcome] = useState(false);
  const [loadingNdc, setLoadingNdc] = useState(false);

  const createNotification = (documentType) => ({
    id: Date.now(),
    title: `${documentType} downloaded successfully`,
    type: 'download',
    isUnRead: true,
    createdAt: new Date(),
  });

useEffect(() => {
  const fetchLoanDetails = async () => {
    setLoading(true);
    setErrorMsg('');

    try {
      let payload = {};
      const isAccountNumber = typeof loan_id === 'string' && loan_id.startsWith('1BERAR');

      if (isAccountNumber) {
        payload = { loan_account: loan_id };
      } else {
        payload = { loan_id };
      }

      const response = await axios.post(endpoints.auth.loanDetails, payload);
      const loanData = response.data?.loan_details?.[0];

      if (loanData) {
        setLoanDetails(loanData);
      } else {
        setErrorMsg('Unable to find customer.');
      }
    } catch (error) {
      console.error(error);
      setErrorMsg('Something went wrong while fetching loan details.');
    } finally {
      setLoading(false);
    }
  };

  if (loan_id) {
    fetchLoanDetails();
  }
}, [loan_id]);

  const handleDownloadNdc = async () => {
    const cleanLoanId = loan_id.replace(/\.0$/, '');
    setLoadingNdc(true);
    setSuccessMsg(''); setErrorMsg('');
    try {
      const response = await axios.post(
        endpoints.auth.getNdc,
        { loan_id: cleanLoanId },
        { responseType: 'blob', validateStatus: () => true }
      );
      if (response.status === 404 || response.data.size === 0) {
        throw new Error();
      }
      const contentType = response.headers['content-type'];
      if (contentType !== 'application/pdf') {
        const text = await response.data.text();
        if (text.startsWith('{') || text.startsWith('<')) {
          throw new Error();
        }
      }

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'NDC.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setSuccessMsg('NDC Letter Downloaded Successfully.');
      setTimeout(() => setSuccessMsg(''), 3000);
      dispatch({ type: 'ADD_NOTIFICATION', payload: createNotification('NDC') });
    } catch (error) {
      setErrorMsg('NDC Letter not found for this loan.');
      setTimeout(() => setErrorMsg(''), 3000);
      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: {
          ...createNotification('NDC'),
          title: 'Failed to download NDC',
          isError: true,
        },
      });
    } finally {
      setLoadingNdc(false);
    }
  };

  const handleDownloadWelcomeLetter = async () => {
    const cleanLoanId = loan_id.replace(/\.0$/, '');
    setLoadingWelcome(true);
    setSuccessMsg(''); setErrorMsg('');
    try {
      const response = await axios.post(
        endpoints.auth.getWelcomletter,
        { loan_id: cleanLoanId },
        { responseType: 'blob' }
      );
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'WelcomeLetter.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setSuccessMsg('Welcome Letter Downloaded Successfully.');
      setTimeout(() => setSuccessMsg(''), 3000);
      dispatch({ type: 'ADD_NOTIFICATION', payload: createNotification('Welcome Letter') });
    } catch (error) {
      setErrorMsg('Welcome Letter not found for this loan.');
      setTimeout(() => setErrorMsg(''), 3000);
      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: {
          ...createNotification('Welcome Letter'),
          title: 'Failed to download Welcome Letter',
          isError: true,
        },
      });
    } finally {
      setLoadingWelcome(false);
    }
  };

  const handleDownloadKfs = async () => {
    const cleanLoanId = loan_id.replace(/\.0$/, '');
    setLoadingKfs(true);
    setSuccessMsg(''); setErrorMsg('');
    try {
      const response = await axios.post(
        endpoints.auth.getKfs,
        { loan_id: cleanLoanId },
        { responseType: 'blob' }
      );
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'KFS.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setSuccessMsg('KFS Letter Downloaded Successfully.');
      setTimeout(() => setSuccessMsg(''), 3000);
      dispatch({ type: 'ADD_NOTIFICATION', payload: createNotification('KFS') });
    } catch (error) {
      setErrorMsg('KFS Letter not found for this loan.');
      setTimeout(() => setErrorMsg(''), 3000);
      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: {
          ...createNotification('KFS'),
          title: 'Failed to download KFS',
          isError: true,
        },
      });
    } finally {
      setLoadingKfs(false);
    }
  };

  function formatDate(dateStr) {
    if (!dateStr) return 'NA';
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return 'NA';
    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    return `${day}- ${month}- ${year}`;
  }

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Loan Account Details"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Loan account', href: paths.dashboard.lan_details },
          { name: 'View' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />
      {!!errorMsg && <Alert severity="error" sx={{ mb: 3 }}>{errorMsg}</Alert>}
      {!!successMsg && <Alert severity="success" sx={{ mb: 3 }}>{successMsg}</Alert>}
      
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
        flexWrap="wrap"
        gap={2}
      >
        <Typography variant="h6" fontWeight="bold">
          Loan ID : {loan_id}
        </Typography>
        <Box display="flex" gap={2} flexWrap="wrap">
          <LoadingButton
            variant="contained"
            color="primary"
            onClick={handleDownloadKfs}
            loading={loadingKfs}
            loadingIndicator={
              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                sx={{ color: 'white' }}
              >
                <CircularProgress size={16} color="inherit" sx={{ mr: 1 }} />
                <span>Processing...</span>
              </Box>
            }
            sx={{
              minWidth: 160,
              bgcolor: loadingKfs ? 'primary.dark' : 'primary.main',
              '&:hover': {
                bgcolor: loadingKfs ? 'primary.dark' : 'primary.dark',
              },
              '&.Mui-disabled': {
                bgcolor: loadingKfs ? 'primary.dark' : 'primary.main',
                color: 'white',
              },
              '& .MuiLoadingButton-loadingIndicator': {
                left: '50%',
                transform: 'translateX(-50%)',
              },
            }}
            startIcon={!loadingKfs && <Iconify icon="eva:download-outline" />}
          >
            {loadingKfs ? '' : 'KFS'}
          </LoadingButton>

          <LoadingButton
            variant="contained"
            color="primary"
            onClick={handleDownloadWelcomeLetter}
            loading={loadingWelcome}
            loadingIndicator={
              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                sx={{ color: 'white' }}
              >
                <CircularProgress size={16} color="inherit" sx={{ mr: 1 }} />
                <span>Processing...</span>
              </Box>
            }
            sx={{
              minWidth: 180,
              bgcolor: loadingWelcome ? 'primary.dark' : 'primary.main',
              '&:hover': {
                bgcolor: loadingWelcome ? 'primary.dark' : 'primary.dark',
              },
              '&.Mui-disabled': {
                bgcolor: loadingWelcome ? 'primary.dark' : 'primary.main',
                color: 'white',
              },
              '& .MuiLoadingButton-loadingIndicator': {
                left: '50%',
                transform: 'translateX(-50%)',
              },
            }}
            startIcon={!loadingWelcome && <Iconify icon="eva:download-outline" />}
          >
            {loadingWelcome ? '' : 'Welcome Letter'}
          </LoadingButton>

          <LoadingButton
            variant="contained"
            color="primary"
            onClick={handleDownloadNdc}
            loading={loadingNdc}
            loadingIndicator={
              <Box display="flex" alignItems="center" sx={{ color: 'white' }}>
                <CircularProgress size={16} color="inherit" sx={{ mr: 1 }} />
                <span>Processing...</span>
              </Box>
            }
            startIcon={!loadingNdc && <Iconify icon="eva:download-outline" />}
            sx={{
              minWidth: 150,
              bgcolor: loadingNdc ? 'primary.dark' : 'primary.main',
              '&:hover': {
                bgcolor: loadingNdc ? 'primary.dark' : 'primary.dark',
              },
              '&.Mui-disabled': {
                bgcolor: loadingNdc ? 'primary.dark' : 'primary.main',
                color: 'white',
              },
              '& .MuiLoadingButton-loadingIndicator': {
                left: '50%',
                transform: 'translateX(-50%)',
              },
            }}
          >
            {loadingNdc ? '' : 'NDC'}
          </LoadingButton>
        </Box>
      </Box>

      <Grid container spacing={2}>
        {loading ? (
          <Grid item xs={12}>
            <Card sx={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Stack alignItems="center" justifyContent="center" sx={{ width: '100%', p: 5 }}>
                <Typography variant="h6">Loading loan details please wait...</Typography>
                <CircularProgress />
              </Stack>
            </Card>
          </Grid>
        ) : (
          <>
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <Stack spacing={2}>
                  <Card>
                    <Form>
                      <CardHeader title="Customer Details" />
                      <Stack spacing={2} sx={{ p: 3, typography: 'body2' }}>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Branch Name :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.branch_name ? loanDetails.branch_name : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Branch State :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.branch_state ? loanDetails.branch_state : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Customer Name :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.customer_name ? loanDetails.customer_name : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>DOB :</b></Grid>
                          <Grid item xs={6}>{formatDate(loanDetails?.dob)}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Mobile Number :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.primary_mobile_number
                            ? `${loanDetails.primary_mobile_number.slice(0, 2)}******${loanDetails.primary_mobile_number.slice(-2)}`
                            : '' ? loanDetails.primary_mobile_number : 'NA'}
                          </Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Gender :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.gender ? loanDetails.gender : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Permanent Address :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.permanent_address ? loanDetails.permanent_address : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Permanent City :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.permanent_city ? loanDetails.permanent_city : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Permanent Country :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.permanent_country ? loanDetails.permanent_country : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Permanent District :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.permanent_district ? loanDetails.permanent_district : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Permanent State :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.permanent_state ? loanDetails.permanent_state : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Permanent Taluka :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.permanent_taluka ? loanDetails.permanent_taluka : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Permanent Zipcode :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.permanent_zipcode ? loanDetails.permanent_zipcode : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Residental Address :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.residential_address ? loanDetails.residential_address : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Residental City :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.residential_city ? loanDetails.residential_city : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Residental Country :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.residential_country ? loanDetails.residential_country : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Residental District :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.residential_district ? loanDetails.residential_district : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Residental State :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.residential_state ? loanDetails.residential_state : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Residental Taluka :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.residential_taluka ? loanDetails.residential_taluka : 'NA'}</Grid>
                        </Grid>
                        <Grid container spacing={1} alignItems="center">
                          <Grid item xs={6}><b>Residental Zipcode :</b></Grid>
                          <Grid item xs={6}>{loanDetails?.residential_zipcode ? loanDetails.residential_zipcode : 'NA'}</Grid>
                        </Grid>
                      </Stack>
                    </Form>
                  </Card>

                  {/* Vehicle Details */}
                  {loanDetails?.scheme_name !== 'PL Unsecured' && (
                    <Card>
                      <Form>
                        <CardHeader title="Vehicle Details" />
                        <Stack spacing={2} sx={{ p: 3, typography: 'body2' }}>
                          <Grid container spacing={1} alignItems="center">
                            <Grid item xs={6}><b>Assest Classification :</b></Grid>
                            <Grid item xs={6}>{loanDetails?.asset_classification ? loanDetails.asset_classification : 'NA'}</Grid>
                          </Grid>
                          <Grid container spacing={1} alignItems="center">
                            <Grid item xs={6}><b>Assest Cost :</b></Grid>
                            <Grid item xs={6}>Rs. {loanDetails?.asset_cost ? loanDetails.asset_cost : 'NA'}</Grid>
                          </Grid>
                          <Grid container spacing={1} alignItems="center">
                            <Grid item xs={6}><b>Brand :</b></Grid>
                            <Grid item xs={6}>{loanDetails?.brand ? loanDetails.brand : 'NA'}</Grid>
                          </Grid>
                          <Grid container spacing={1} alignItems="center">
                            <Grid item xs={6}><b>Model :</b></Grid>
                            <Grid item xs={6}>{loanDetails?.asset_model ? loanDetails.asset_model : 'NA'}</Grid>
                          </Grid>
                          <Grid container spacing={1} alignItems="center">
                            <Grid item xs={6}><b>Vehicle Number :</b></Grid>
                            <Grid item xs={6}>{loanDetails?.registration_number ? loanDetails.registration_number : 'NA'}</Grid>
                          </Grid>
                          <Grid container spacing={1} alignItems="center">
                            <Grid item xs={6}><b>Chassis Number :</b></Grid>
                            <Grid item xs={6}>{loanDetails?.chasis_number ? loanDetails.chasis_number : 'NA'}</Grid>
                          </Grid>
                          <Grid container spacing={1} alignItems="center">
                            <Grid item xs={6}><b>Engine Number :</b></Grid>
                            <Grid item xs={6}>{loanDetails?.engine_number ? loanDetails.engine_number : 'NA'}</Grid>
                          </Grid>
                        </Stack>
                      </Form>
                    </Card>
                  )}
                </Stack>
              </Card>
            </Grid>

            {/* Loan Details */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <Form>
                  <CardHeader title="Loan Details" />
                  <Stack spacing={2} sx={{ p: 3, typography: 'body2' }}>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Installment Amount :</b></Grid>
                      <Grid item xs={6}>Rs. {loanDetails?.installment_amount ? loanDetails.installment_amount : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Interest Start Date :</b></Grid>
                      <Grid item xs={6}>{formatDate(loanDetails?.interest_start_date)}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Last Receipt Amount :</b></Grid>
                      <Grid item xs={6}>Rs. {loanDetails?.last_receipt_amount ? loanDetails.last_receipt_amount : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Last Receipt Date :</b></Grid>
                      <Grid item xs={6}>{formatDate(loanDetails?.last_receipt_date)}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Disbursal Amount :</b></Grid>
                      <Grid item xs={6}>Rs. {loanDetails?.disbursal_amount ? loanDetails.disbursal_amount : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Net DIsbursal Amount :</b></Grid>
                      <Grid item xs={6}>Rs. {loanDetails?.net_disbursed_amount ? loanDetails.net_disbursed_amount : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Disbursal Date :</b></Grid>
                      <Grid item xs={6}>{formatDate(loanDetails?.disbursal_date)}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Payment Mode :</b></Grid>
                      <Grid item xs={6}>{loanDetails?.payment_mode ? loanDetails.payment_mode : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>APR Rate :</b></Grid>
                      <Grid item xs={6}>{loanDetails?.apr_rate ? loanDetails.apr_rate : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Balance Principal :</b></Grid>
                      <Grid item xs={6}>{loanDetails?.balance_principal ? loanDetails.balance_principal : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>First Installment Due Date :</b></Grid>
                      <Grid item xs={6}>{formatDate(loanDetails?.first_installment_due_date)}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Account Number :</b></Grid>
                      <Grid item xs={6}>{loanDetails?.loan_account ? loanDetails.loan_account : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Loan ID :</b></Grid>
                      <Grid item xs={6}>{loanDetails?.loan_id ? loanDetails.loan_id : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Scheme Name :</b></Grid>
                      <Grid item xs={6}>{loanDetails?.scheme_name ? loanDetails.scheme_name : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Tenure(Month):</b></Grid>
                      <Grid item xs={6}>{loanDetails?.tenure ? parseInt(loanDetails.tenure, 10) : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Maturity Date:</b></Grid>
                      <Grid item xs={6}>{formatDate(loanDetails?.maturity_date)}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Loan Status :</b></Grid>
                      <Grid item xs={6}>
                        {loanDetails?.loan_status === 'A'
                          ? 'Active'
                          : loanDetails?.loan_status === 'C'
                            ? 'Closed'
                            : loanDetails?.loan_status || 'NA'}
                      </Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Principal Outstanding :</b></Grid>
                      <Grid item xs={6}>Rs. {loanDetails?.principal_outstanding ? loanDetails.principal_outstanding : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Rate of Interest :</b></Grid>
                      <Grid item xs={6}>{loanDetails?.rate_of_interest ? loanDetails.rate_of_interest : 'NA'}%</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Sanction Date :</b></Grid>
                      <Grid item xs={6}>{formatDate(loanDetails?.sanction_date)}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Sanction Amount :</b></Grid>
                      <Grid item xs={6}>Rs. {loanDetails?.sanctioned_amount ? loanDetails.sanctioned_amount : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Scheme Name :</b></Grid>
                      <Grid item xs={6}>{loanDetails?.scheme_name ? loanDetails.scheme_name : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Total Outstanding :</b></Grid>
                      <Grid item xs={6}>{loanDetails?.total_outstanding ? loanDetails.total_outstanding : 'NA'}</Grid>
                    </Grid>
                    <Grid container spacing={1} alignItems="center">
                      <Grid item xs={6}><b>Total Received Amount :</b></Grid>
                      <Grid item xs={6}>Rs. {loanDetails?.total_received_amount ? loanDetails.total_received_amount : 'NA'}</Grid>
                    </Grid>
                  </Stack>
                </Form>
              </Card>
            </Grid>
          </>
        )}
      </Grid>
    </DashboardContent>
  );
}

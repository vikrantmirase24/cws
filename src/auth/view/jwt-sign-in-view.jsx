import { z as zod } from 'zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import LoadingButton from '@mui/lab/LoadingButton';
import { Box, Alert, Typography } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { Form, Field } from 'src/components/hook-form';

import { FormHead } from 'src/auth/components/form-head';

import { signInWithPassword } from '../context';
import { useData } from '../context/initialState';

// Zod validation schema
export const SignInSchema = zod.object({
  username: zod
    .string()
    .min(1, { message: 'Mobile/LAN number is required!' })
    .refine((val) => {
      const value = val.trim();
      const mobilePattern = /^\d{10}$/;
      const loanNumericPattern = /^\d{5,7}$/;
      const loanAlphaNumericPattern = /^[a-zA-Z0-9]{18}$/;

      return (
        mobilePattern.test(value) ||
        loanNumericPattern.test(value) ||
        loanAlphaNumericPattern.test(value)
      );
    }, {
      message:
        'Enter a 10-digit mobile number, 5–7 digit loan ID, or 18-character alphanumeric Loan Account Number.',
    }),
});

export function JwtSignInView() {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState('');
  const { dispatch } = useData();

  const methods = useForm({
    resolver: zodResolver(SignInSchema),
    defaultValues: { username: '' },
  });

  const {
    handleSubmit,
    formState: { isSubmitting, errors },
  } = methods;

 const onSubmit = handleSubmit(async (data) => {
  const username = data.username.trim();

  try {
    await signInWithPassword({ username });
    dispatch({ type: 'VERIFY_OTP', payload: { username } });
    router.push(paths.auth.verify);
  } catch (error) {
    const status = error?.response?.status;
    switch (status) {
      case 400:
        setErrorMsg('Enter a 10 digit mobile number or 5-7 digits of loan ID or 18 digit LAN No.');
        break;
      case 404:
        setErrorMsg('Customer not found.'); 
        break;
      case 500:
        setErrorMsg('Internal Server Error, Failed to send OTP.');
        break;
      default:
        setErrorMsg('Something went wrong. Please try again.');
    }
  }
});

  return (
    <>
      <Box
        component="img"
        src="/logo/logo-full.png"
        sx={{ borderRadius: '8px', width: 270, alignSelf: 'center', marginBottom: 2 }}
      />
      <Typography variant="h3" fontWeight="bold" sx={{ alignSelf: 'center', marginBottom: '15px' }}>
        Customer Portal
      </Typography>

      <FormHead title="Sign in with Mobile Number/LAN Number" />

      {!!errorMsg && <Alert severity="error">{errorMsg}</Alert>}

      <Form methods={methods} onSubmit={onSubmit}>
        <Box gap={3} display="flex" flexDirection="column">
          <Field.Text
            name="username"
            label="Mobile Number /Loan ID / LAN Number"
            InputLabelProps={{ shrink: true }}
            error={!!errors.username}
            helperText={errors.username?.message}
            inputProps={{ maxLength: 18 }}
            sx={{ mt: 3 }}
          />

          <LoadingButton
            fullWidth
            color="inherit"
            size="large"
            type="submit"
            variant="contained"
            loading={isSubmitting}
          >
            Proceed to Login
          </LoadingButton>
        </Box>
      </Form>
    </>
  );
}

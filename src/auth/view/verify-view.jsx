import { z as zod } from 'zod';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Alert } from '@mui/material';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { EmailInboxIcon } from 'src/assets/icons';

import { Form, Field } from 'src/components/hook-form';

import { FormHead } from 'src/auth/components/form-head';
import { FormResendCode } from 'src/auth/components/form-resend-code';
import { FormReturnLink } from 'src/auth/components/form-return-link';

import { verifyOtp } from '../context';
import { useAuthContext } from '../hooks';
import { useData } from '../context/initialState';

const VerifySchema = zod.object({
  code: zod.string().min(6, { message: 'Code must be at least 6 characters!' }),
});

export function VerifyView() {
  const router = useRouter();
  const { checkUserSession } = useAuthContext();
  const { state } = useData();
  sessionStorage.setItem('username', state.username.username);

  const methods = useForm({
    resolver: zodResolver(VerifySchema),
    defaultValues: { code: '' },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    setError,
    reset,
  } = methods;

  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes

  // ⏱ Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) return undefined;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const min = String(Math.floor(seconds / 60)).padStart(2, '0');
    const sec = String(seconds % 60).padStart(2, '0');
    return `${min}:${sec}`;
  };

  const onSubmit = handleSubmit(async ({ code }) => {
    const username = sessionStorage.getItem('username');
    const otp = code;
    const user_agent = navigator.userAgent;

    try {
      const ipRes = await fetch('https://api.ipify.org?format=json');
      const { ip: ip_address } = await ipRes.json();

      await verifyOtp({ username, otp, ip_address, user_agent });

      await checkUserSession?.();
      router.push(paths.dashboard.root);
    } catch (error) {
      const status = error?.response?.status;
      let message = '';

      switch (status) {
        case 400:
          message = 'Invalid or expired OTP.';
          break;
        case 404:
          message = 'Customer not found.';
          break;
        case 500:
          message = 'Internal Server Error. Please try again.';
          break;
        default:
          message = 'Invalid OTP.';
          break;
      }
      setErrorMsg(message);
    }
  });

  const resendOtp = async () => {
    setResendLoading(true);
    setResendMessage('');
    setErrorMsg('');
    setTimeLeft(180); // Reset the timer

    try {
      const response = await axiosInstance.post(endpoints.auth.signIn, {
        username: state.username.username,
      });

      if (response.status === 200) {
        setResendMessage('OTP sent successfully!');
        reset({ code: '' });
        setTimeout(() => {
          setResendMessage('');
        }, 3000);
      } else {
        setResendMessage('Unexpected response from server.');
      }
    } catch (error) {
      setResendMessage('Failed to resend OTP. Please try again.');
      setTimeout(() => {
        setResendMessage('');
      }, 3000);
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <>
      <FormHead
        icon={<EmailInboxIcon />}
        title="Please check your mobile number!"
        description={`We've sent a 6-digit confirmation code to your mobile or landline.\nPlease enter the code below to verify.`}
      />

      <Form methods={methods} onSubmit={onSubmit}>
        <Box gap={3} display="flex" flexDirection="column">
          {!!errorMsg && <Alert severity="error">{errorMsg}</Alert>}
          {resendMessage && (
            <Alert severity={resendMessage.includes('successfully') ? 'success' : 'error'}>
              {resendMessage}
            </Alert>
          )}
          <Field.Code name="code" />

          <LoadingButton
            fullWidth
            size="large"
            type="submit"
            variant="contained"
            loading={isSubmitting}
            loadingIndicator="Verifying..."
            disabled={timeLeft === 0}
          >
            Verify OTP
          </LoadingButton>
        </Box>
        <Box textAlign="center" sx={{ color: 'text.secondary', mt: 2 }}>
          OTP expires in: <strong>{formatTime(timeLeft)}</strong>
        </Box>
      </Form>

      <FormResendCode
        onResendCode={resendOtp}
        disabled={resendLoading}
      />

      <FormReturnLink href={paths.auth.signIn} />
    </>
  );
}

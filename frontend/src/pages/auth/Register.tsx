import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axios from 'axios';

import { register as registerUser } from '../../api/auth';
import { useAuth } from '../../contexts/AuthContext';

import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

interface RegisterForm {
  name: string;
  email: string;
  password: string;
}

export default function Register() {
  const navigate = useNavigate();

  const auth = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>();

  async function onSubmit(data: RegisterForm) {
    try {
      const response = await registerUser(data);

      auth.login(response.token);

      navigate('/dashboard');
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? getApiErrorMessage(err.response?.data)
        : 'Registration failed. Please try again.';

      alert(message);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-6">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-md space-y-6 rounded-xl border bg-white p-8"
      >
        <div>
          <h1 className="text-3xl font-bold">
            Create Account
          </h1>

          <p className="mt-1 text-gray-500">
            Register to start tracking your expenses
          </p>
        </div>

        <Input
          label="Name"
          type="text"
          {...register('name', {
            required: 'Name is required',
          })}
          error={errors.name?.message}
        />

        <Input
          label="Email"
          type="email"
          {...register('email', {
            required: 'Email is required',
          })}
          error={errors.email?.message}
        />

        <Input
          label="Password"
          type="password"
          {...register('password', {
            required: 'Password is required',
            minLength: {
              value: 8,
              message: 'Password must be at least 8 characters',
            },
          })}
          error={errors.password?.message}
        />

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Register'}
        </Button>

        <p className="text-center text-sm">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-green-600 hover:underline"
          >
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}

function getApiErrorMessage(data: unknown): string {
  if (typeof data !== 'object' || data === null || !('message' in data)) {
    return 'Registration failed. Please try again.';
  }

  const message = data.message;
  if (Array.isArray(message)) return message.join(', ');
  if (typeof message === 'string') return message;
  return 'Registration failed. Please try again.';
}

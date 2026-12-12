import { beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { useAuthStore } from '../stores/authStore';

beforeEach(cleanup);
describe('onboarding route recovery',()=>{
 it('returns an unfinished account to onboarding',()=>{
  useAuthStore.setState({isAuthenticated:true,loading:false,user:{onboardingCompleted:false} as any});
  render(<MemoryRouter initialEntries={['/']}><Routes><Route path="/" element={<ProtectedRoute>Dashboard</ProtectedRoute>}/><Route path="/onboarding" element={<div>Resume onboarding</div>}/></Routes></MemoryRouter>);
  expect(screen.getByText('Resume onboarding')).toBeInTheDocument();
 });
 it('returns a finished account to the dashboard',()=>{
  useAuthStore.setState({isAuthenticated:true,loading:false,user:{onboardingCompleted:true} as any});
  render(<MemoryRouter initialEntries={['/onboarding']}><Routes><Route path="/" element={<div>Dashboard</div>}/><Route path="/onboarding" element={<ProtectedRoute>Introduction</ProtectedRoute>}/></Routes></MemoryRouter>);
  expect(screen.getByText('Dashboard')).toBeInTheDocument();
 });
});

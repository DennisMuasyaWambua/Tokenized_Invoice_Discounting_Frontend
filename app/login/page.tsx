"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { auth, setAuthSession } from "../utils/api";
import {useForm}from "react-hook-form";
import Link from "next/link";
interface LoginForm{
  email:string,
  password:string,
}
const Login = () => {
  const router = useRouter();
  const [error, setError] = useState("");
  const{register,handleSubmit,formState:{errors,isSubmitting}}=useForm<LoginForm>();
  const onSubmit= async (data:LoginForm)=>{
    setError("");
    try{
      const response = await auth.login(data);
      setAuthSession(response);
      router.push("/dashboard");
    }catch(submitError){
      console.error("Login failed:",submitError);
      setError(submitError instanceof Error ? submitError.message : "Invalid email or password");
    }
      
  };
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Left Panel - Hidden on mobile, visible on lg screens */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0052a3] to-[#002952] p-12 flex-col justify-between">
        <div className="max-w-lg">
          {/* Logo and Brand */}
          <div className="flex items-center gap-4 mb-12">
            <div className="w-12 h-12 bg-white/10 rounded-xl border border-white/20 flex items-center justify-center">
              <span className="text-white text-xl font-bold">N</span>
            </div>
            <div>
              <h1 className="text-white text-xl font-bold">Nexus Protocol</h1>
              <p className="text-white/80 text-xs">Receivables Financing Platform</p>
            </div>
          </div>

          {/* Hero Text */}
          <div className="mb-12">
            <h2 className="text-white text-3xl lg:text-4xl font-bold mb-4">
              Institutional-Grade
              <br />
              Receivables Financing
            </h2>
            <p className="text-white/90 text-base">
              Secure, compliant invoice discounting for healthcare providers, manufacturers, and exporters.
            </p>
          </div>

          {/* Features */}
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-white text-sm font-semibold mb-1">CBK Compliant</h3>
                <p className="text-white/80 text-xs">
                  Regulated receivables financing in compliance with Central Bank of Kenya guidelines
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-white text-sm font-semibold mb-1">eTIMS Integration</h3>
                <p className="text-white/80 text-xs">
                  Direct integration with Kenya Revenue Authority for invoice verification
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-white text-sm font-semibold mb-1">Institutional Security</h3>
                <p className="text-white/80 text-xs">
                  Bank-grade encryption and multi-factor authentication
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-white/60 text-xs">
          <p>© 2024 Nexus Protocol. All rights reserved.</p>
          <p className="mt-1">Regulated receivables financing facility.</p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo - Only visible on small screens */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-[#0052a3]/10 rounded-xl border border-[#0052a3]/20 flex items-center justify-center">
              <span className="text-[#0052a3] text-lg font-bold">N</span>
            </div>
            <div>
              <h1 className="text-gray-900 text-lg font-bold">Nexus Protocol</h1>
              <p className="text-gray-600 text-xs">Receivables Financing Platform</p>
            </div>
          </div>

          {/* Sign In Header */}
          <div className="mb-8">
            <h2 className="text-gray-900 text-2xl font-bold mb-2">Sign In</h2>
            <p className="text-gray-600 text-sm">Access your receivables financing account</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-gray-700 text-xs font-medium mb-2">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                {...register('email',{required:"Email is required"})}
                id="email"
                name="email"
                type="email"
                className="w-full px-4 py-2.5 bg-white rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052a3] focus:border-transparent"
                placeholder="your.email@company.com"
              />
              {
                errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
              }
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-gray-700 text-xs font-medium mb-2">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  {...register('password',{required:"Password is required"})}
                  id="password"
                  name="password"
                  type="password"
                  className="w-full px-4 py-2.5 bg-white rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052a3] focus:border-transparent"
                  placeholder="Enter your password"
                />
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Remember me & Forgot password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-gray-400 text-[#0052a3] focus:ring-[#0052a3]"
                />
                <span className="text-gray-600 text-xs">Remember me</span>
              </label>
              <button type="button" className="text-[#0052a3] text-xs font-medium hover:underline">
                Forgot password?
              </button>
            </div>

            {error ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            {/* Submit Button */}
            <button
              disabled={isSubmitting}
              type="submit"
              className="w-full bg-[#0066cc] hover:bg-[#0052a3] text-white text-sm font-medium py-3 rounded-lg transition-colors"
            >
              {isSubmitting ? "Signing in..." : "Sign In"}
            </button>

            {/* Sign Up Link */}
            <p className="text-center text-gray-600 text-xs">
              Don&apos;t have an account?{" "}
              <Link type="button" className="text-[#0052a3] font-medium hover:underline" href="/registration">
                Request Access
              </Link>
            </p>
          </form>

          {/* Terms */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-gray-500 text-[10px] leading-relaxed">
              By signing in, you acknowledge that you have read and agree to our Terms of Service and Privacy Policy. All transactions are subject to internal credit approval and regulatory compliance.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login

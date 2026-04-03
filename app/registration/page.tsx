"use client"
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { auth, roles, convertFileToBase64, type RegistrationForm, type Role } from "../utils/api";

const Registration = () => {
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [activeRoles, setActiveRoles] = useState<Role[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File | null>>({
    national_id: null,
    business_certificate: null,
    kra_certificate: null,
  });

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isSubmitting }
  } = useForm<RegistrationForm>();

  const password = watch("password");
  
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const rolesData = await roles.getActiveRoles();
        setActiveRoles(rolesData);
      } catch (err) {
        console.error('Failed to fetch roles:', err);
      }
    };
    
    fetchRoles();
  }, []);

  const handleFileChange = (fieldName: string, files: FileList | null) => {
    if (files && files.length > 0) {
      setUploadedFiles(prev => ({ ...prev, [fieldName]: files[0] }));
    }
  };

  const nextStep = async () => {
    const fieldsToValidate: (keyof RegistrationForm)[][] = [
      ['first_name', 'last_name', 'email', 'phone_number', 'password', 'password_confirm'],
      ['business_name', 'kra_pin', 'business_registration_number', 'business_type', 'county'],
      ['national_id', 'business_certificate', 'kra_certificate', 'terms_accepted']
    ];

    const isValid = await trigger(fieldsToValidate[step - 1]);
    if (isValid) setStep(step + 1);
  };

  const prevStep = () => setStep(step - 1);

  const onSubmit = async (data: RegistrationForm) => {
    setError("");
    try {
      // Create username from first and last name
      const username = `${data.first_name.toLowerCase()}${data.last_name.toLowerCase()}`.replace(/\s+/g, '');
      
      // Convert uploaded files to base64
      const nationalIdBase64 = uploadedFiles.national_id ? await convertFileToBase64(uploadedFiles.national_id) : "";
      const businessCertBase64 = uploadedFiles.business_certificate ? await convertFileToBase64(uploadedFiles.business_certificate) : "";
      const kraCertBase64 = uploadedFiles.kra_certificate ? await convertFileToBase64(uploadedFiles.kra_certificate) : "";
      
      // Map frontend form data to backend API format
      const registrationPayload = {
        username: username,
        email: data.email,
        mobile_number: data.phone_number,
        password: data.password,
        password_confirm: data.password_confirm,
        company_name: data.business_name,
        kra_pin: data.kra_pin,
        role_name: data.business_type,
        national_id: nationalIdBase64,
        business_certificate: businessCertBase64,
        kra_certificate: kraCertBase64
      };

      const response = await auth.register(registrationPayload);

      console.log(response);
      
      // Store the auth token
      if (response.token) {
        localStorage.setItem('auth_token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
      }
      
      // Redirect to login or dashboard
      window.location.href = "/login";
    } catch (err) {
      let errorMessage = "Registration failed";
      
      if (err instanceof Error) {
        try {
          const errorData = JSON.parse(err.message);
          // Handle validation errors from backend
          if (typeof errorData === 'object') {
            const errorMessages = Object.entries(errorData)
              .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
              .join('\n');
            errorMessage = errorMessages;
          } else {
            errorMessage = err.message;
          }
        } catch {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-[#0052a3] to-[#002952] p-12 flex-col justify-between">
        <div>
          <div className="flex items-center gap-4 mb-12">
            <div className="w-12 h-12 bg-white/10 rounded-xl border border-white/20 flex items-center justify-center">
              <span className="text-white text-xl font-bold">N</span>
            </div>
            <div>
              <h1 className="text-white text-xl font-bold">Nexus Protocol</h1>
              <p className="text-white/80 text-xs">Receivables Financing Platform</p>
            </div>
          </div>

          <h2 className="text-white text-2xl font-bold mb-4">
            Join Kenya&apos;s Leading<br />Receivables Financing Platform
          </h2>

          <div className="space-y-4 mt-8">
            {[
              "Fast approval process with internal credit assessment",
              "Advance rates up to 90% of invoice value",
              "Direct M-Pesa disbursement within 24 hours",
              "CBK compliant and fully regulated"
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-3">
                <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-white/90 text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-white/60 text-xs">© 2024 Nexus Protocol. All rights reserved.</p>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 p-6 lg:p-12 overflow-y-auto">
        <div className="max-w-xl mx-auto">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-[#0052a3]/10 rounded-xl border border-[#0052a3]/20 flex items-center justify-center">
              <span className="text-[#0052a3] text-lg font-bold">N</span>
            </div>
            <div>
              <h1 className="text-gray-900 text-lg font-bold">Nexus Protocol</h1>
              <p className="text-gray-600 text-xs">Receivables Financing Platform</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Access</h2>
          <p className="text-gray-600 text-sm mb-8">
            Complete the registration process to access receivables financing
          </p>

          {/* Stepper */}
          <div className="flex items-center justify-center mb-8">
            {[1, 2, 3].map((num) => (
              <div key={num} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300
                  ${step > num 
                    ? 'bg-green-500 text-white' 
                    : step === num 
                      ? 'bg-[#0052a3] text-white' 
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {step > num ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : num}
                </div>
                {num < 3 && (
                  <div className={`w-16 h-1 mx-2 transition-all duration-300 ${step > num ? 'bg-green-500' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-6">
              <div className="whitespace-pre-line">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Step 1 - Personal Info */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 text-xs font-medium mb-2">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      {...register("first_name", { required: "First name is required" })}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052a3]"
                      placeholder="John"
                    />
                    {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-gray-700 text-xs font-medium mb-2">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      {...register("last_name", { required: "Last name is required" })}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052a3]"
                      placeholder="Kamau"
                    />
                    {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 text-xs font-medium mb-2">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    {...register("email", { 
                      required: "Email is required",
                      pattern: { value: /^\S+@\S+$/i, message: "Invalid email" }
                    })}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052a3]"
                    placeholder="john.kamau@company.com"
                  />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>

                <div>
                  <label className="block text-gray-700 text-xs font-medium mb-2">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register("phone_number", { required: "Phone number is required" })}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052a3]"
                    placeholder="0712 345 678"
                  />
                  {errors.phone_number && <p className="text-red-500 text-xs mt-1">{errors.phone_number.message}</p>}
                </div>

                <div>
                  <label className="block text-gray-700 text-xs font-medium mb-2">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    {...register("password", { 
                      required: "Password is required",
                      minLength: { value: 8, message: "Minimum 8 characters" }
                    })}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052a3]"
                    placeholder="Create a strong password"
                  />
                  <p className="text-gray-500 text-xs mt-1">Minimum 8 characters with uppercase, lowercase, and numbers</p>
                  {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                </div>

                <div>
                  <label className="block text-gray-700 text-xs font-medium mb-2">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    {...register("password_confirm", { 
                      required: "Please confirm password",
                      validate: value => value === password || "Passwords do not match"
                    })}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052a3]"
                    placeholder="Re-enter your password"
                  />
                  {errors.password_confirm && <p className="text-red-500 text-xs mt-1">{errors.password_confirm.message}</p>}
                </div>
              </div>
            )}

            {/* Step 2 - Business Info */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 text-xs font-medium mb-2">
                    Business Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register("business_name", { required: "Business name is required" })}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052a3]"
                    placeholder="Nairobi Medical Centre Ltd"
                  />
                  {errors.business_name && <p className="text-red-500 text-xs mt-1">{errors.business_name.message}</p>}
                </div>

                <div>
                  <label className="block text-gray-700 text-xs font-medium mb-2">
                    KRA PIN <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register("kra_pin", { required: "KRA PIN is required" })}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052a3]"
                    placeholder="A001234567Z"
                  />
                  <p className="text-gray-500 text-xs mt-1">Kenya Revenue Authority Personal Identification Number</p>
                  {errors.kra_pin && <p className="text-red-500 text-xs mt-1">{errors.kra_pin.message}</p>}
                </div>

                <div>
                  <label className="block text-gray-700 text-xs font-medium mb-2">
                    Business Registration Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register("business_registration_number", { required: "Registration number is required" })}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052a3]"
                    placeholder="PVT-2020-12345"
                  />
                  {errors.business_registration_number && <p className="text-red-500 text-xs mt-1">{errors.business_registration_number.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 text-xs font-medium mb-2">
                      Business Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      {...register("business_type", { required: "Select business type" })}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052a3] bg-white"
                    >
                      <option value="">Select type</option>
                      {activeRoles.map((role) => (
                        <option key={role.id} value={role.short_name}>
                          {role.name}
                        </option>
                      ))}
                    </select>
                    {errors.business_type && <p className="text-red-500 text-xs mt-1">{errors.business_type.message}</p>}
                  </div>
                  <div>
                    <label className="block text-gray-700 text-xs font-medium mb-2">
                      County <span className="text-red-500">*</span>
                    </label>
                    <select
                      {...register("county", { required: "County is required" })}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052a3] bg-white"
                    >
                      <option value="">Select county</option>
                      <option value="nairobi">Nairobi</option>
                      <option value="mombasa">Mombasa</option>
                      <option value="kisumu">Kisumu</option>
                      <option value="nakuru">Nakuru</option>
                      <option value="eldoret">Uasin Gishu</option>
                      <option value="kiambu">Kiambu</option>
                      <option value="machakos">Machakos</option>
                      <option value="nyeri">Nyeri</option>
                      <option value="meru">Meru</option>
                      <option value="kilifi">Kilifi</option>
                    </select>
                    {errors.county && <p className="text-red-500 text-xs mt-1">{errors.county.message}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3 - Documents */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="text-blue-800 font-medium text-sm mb-1">KYC Verification Required</h3>
                  <p className="text-blue-700 text-xs">
                    Upload the following documents for identity and business verification. All documents will be reviewed by our compliance team.
                  </p>
                </div>

                {[
                  { name: "national_id", label: "National ID / Passport" },
                  { name: "business_certificate", label: "Business Registration Certificate" },
                  { name: "kra_certificate", label: "KRA PIN Certificate" }
                ].map((doc) => (
                  <div key={doc.name}>
                    <label className="block text-gray-700 text-xs font-medium mb-2">
                      {doc.label} <span className="text-red-500">*</span>
                    </label>
                    
                    {uploadedFiles[doc.name] ? (
                      <div className="border-2 border-green-300 bg-green-50 rounded-lg p-4 animate-fadeIn">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                            <div>
                              <p className="text-gray-800 text-sm font-medium truncate max-w-[200px]">
                                {uploadedFiles[doc.name]?.name}
                              </p>
                              <p className="text-green-600 text-xs">Uploaded successfully</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setUploadedFiles(prev => ({ ...prev, [doc.name]: null }))}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#0052a3] transition-colors">
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          {...register(doc.name as keyof RegistrationForm, { 
                            required: `${doc.label} is required`,
                            onChange: (e) => handleFileChange(doc.name, e.target.files)
                          })}
                          className="hidden"
                          id={doc.name}
                        />
                        <label htmlFor={doc.name} className="cursor-pointer">
                          <svg className="w-8 h-8 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                          <p className="text-gray-600 text-sm">Click to upload or drag and drop</p>
                          <p className="text-gray-400 text-xs mt-1">PDF or Image (Max 5MB)</p>
                        </label>
                      </div>
                    )}
                    
                    {errors[doc.name as keyof RegistrationForm] && !uploadedFiles[doc.name] && (
                      <p className="text-red-500 text-xs mt-1">{errors[doc.name as keyof RegistrationForm]?.message}</p>
                    )}
                  </div>
                ))}

                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    {...register("terms_accepted", { required: "You must accept the terms" })}
                    className="mt-1 w-4 h-4 rounded border-gray-300 text-[#0052a3]"
                    id="terms"
                  />
                  <label htmlFor="terms" className="text-gray-600 text-xs">
                    I confirm that all information provided is accurate and I agree to the{" "}
                    <a href="#" className="text-[#0052a3] hover:underline">Terms of Service</a> and{" "}
                    <a href="#" className="text-[#0052a3] hover:underline">Privacy Policy</a>.
                    I understand that all funding is subject to credit approval and regulatory compliance.
                  </label>
                </div>
                {errors.terms_accepted && <p className="text-red-500 text-xs">{errors.terms_accepted.message}</p>}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 mt-8">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex-1 py-3 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
              ) : (
                <Link
                  href="/login"
                  className="flex-1 py-3 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors text-center"
                >
                  Back
                </Link>
              )}
              
              {step < 3 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex-1 py-3 rounded-lg bg-[#0066cc] text-white text-sm font-medium hover:bg-[#0052a3] transition-colors"
                >
                  Continue
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 rounded-lg bg-[#0066cc] text-white text-sm font-medium hover:bg-[#0052a3] disabled:bg-gray-400 transition-colors"
                >
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </button> 
              )}
            </div>

            {/* Login Link */}
            <p className="text-center text-gray-600 text-xs mt-6">
              Already have an account?{" "}
              <Link href="/login" className="text-[#0052a3] font-medium hover:underline">
                Sign In
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Registration;

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Shield, MapPin, Mail } from "lucide-react";
import Link from "next/link";

export default function TutorRegistrationPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: "",
    whatsappNumber: "",
    email: "",
    teachingExperience: "0 year",
    qualification: "",
    subjects: [] as string[],
    boards: [] as string[],
    preferredAreas: [] as string[],
    teachingMode: "",
    currentlyWorking: false,
    currentOccupation: "",
    availability: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const experienceOptions = [
    "0 year", "1 year", "2 year", "3 year", "4 year", "5 year",
    "5+ years", "10+ years", "15+ years", "20+ years", "25+ years", "30+ years"
  ];

  const modeOptions = [
    { value: "home", label: "Offline", hint: "At student's home", icon: "🏠" },
    { value: "online", label: "Online", hint: "Live video classes", icon: "💻" },
    { value: "both", label: "Both", hint: "Online or at home", icon: "🔁" },
  ];

  const occupationOptions = [
    "School Teacher",
    "College Lecturer",
    "Student",
    "Freelancer",
    "Working Professional",
    "Other",
  ];

  const subjectOptions = [
    "Mathematics", "Physics", "Chemistry", "Biology", "English",
    "Hindi", "Social Science", "Computer Science", "Sanskrit",
    "Accountancy", "Business Studies", "Economics"
  ];

  const boardOptions = [
    "CBSE", "ICSE", "IGCSE", "IB", "Karnataka State Board", "NIOS"
  ];

  const areaOptions = [
    "Whitefield", "Marathahalli", "HSR Layout", "Koramangala", "Indiranagar",
    "Jayanagar", "BTM Layout", "Electronic City", "Sarjapur Road", "Bellandur",
    "Bannerghatta Road", "JP Nagar", "Banashankari", "Rajajinagar", "Malleshwaram"
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleMultiSelect = (name: string, value: string) => {
    setFormData(prev => {
      const current = prev[name as keyof typeof formData] as string[];
      if (current.includes(value)) {
        return { ...prev, [name]: current.filter(v => v !== value) };
      } else {
        return { ...prev, [name]: [...current, value] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validate
    if (
      !formData.fullName ||
      !formData.whatsappNumber ||
      !formData.email ||
      !/^\S+@\S+\.\S+$/.test(formData.email) ||
      !formData.teachingMode ||
      formData.preferredAreas.length === 0
    ) {
      setError("Please fill all required fields");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/tutor-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit registration");
      }

      router.push("/tutor-registration/thank-you");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto grid max-w-7xl lg:grid-cols-[480px_1fr]">
        {/* Left Side - Info Panel */}
        <div className="hidden bg-white p-8 lg:block lg:border-r lg:border-slate-200">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-blue-600">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Tutor partial verification
          </Link>

          <h1 className="mb-4 text-5xl font-bold leading-tight text-slate-900">
            Teach students <span className="text-blue-600 italic">near you</span>
          </h1>
          <p className="mb-8 text-lg text-slate-600">
            Share a few quick details. We match you with families in your area, then call you to
            finish your profile.
          </p>

          {/* Image Placeholder */}
          <div className="relative mb-8 overflow-hidden rounded-xl">
            <div className="bth-soft-blue aspect-video">
              <div className="flex h-full items-end justify-center p-4">
                <div className="rounded-lg bg-slate-900/80 px-4 py-2 text-center text-sm text-white backdrop-blur">
                  School teachers, lecturers, students and working professionals all teach with us.
                </div>
              </div>
            </div>
          </div>

          {/* Benefits */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-blue-50 p-2">
                <Clock className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Takes about a minute</h3>
                <p className="text-sm text-slate-600">
                  Just the basics today. We help you finish the rest and answer any questions,
                  usually within 24 hours.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-full bg-blue-50 p-2">
                <MapPin className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Matched by your area</h3>
                <p className="text-sm text-slate-600">
                  We send you families who live close to you.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-full bg-blue-50 p-2">
                <Shield className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Your details stay private</h3>
                <p className="text-sm text-slate-600">
                  Seen only by the Bangalore Tuition Hub team.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="p-6 lg:p-12">
          {/* Mobile Header */}
          <div className="mb-8 lg:hidden">
            <Link href="/" className="mb-4 inline-flex items-center gap-2 text-sm text-blue-600">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back
            </Link>
            <h1 className="text-3xl font-bold text-slate-900">
              Teach students <span className="text-blue-600">near you</span>
            </h1>
          </div>

          <div className="mx-auto max-w-2xl">
            {/* Form Header */}
            <div className="mb-8">
              <h2 className="mb-2 text-xl font-semibold text-slate-900">Your details</h2>
              <p className="text-sm text-slate-600">
                All fields are required. We save your answers as you go, so our team can help you
                finish.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Full Name */}
              <div>
                <label className="mb-2 block text-base font-semibold text-slate-900">
                  1. Full name <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="e.g. Priya Sharma"
                    required
                    className="w-full rounded-lg border border-slate-300 py-3 pl-12 pr-4 text-base focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              {/* WhatsApp Number */}
              <div>
                <label className="mb-2 block text-base font-semibold text-slate-900">
                  2. WhatsApp number <span className="text-red-600">*</span>
                </label>
                <p className="mb-3 text-sm text-slate-600">We'll message you here</p>
                <div className="flex gap-3">
                  <select className="rounded-lg border border-slate-300 px-4 py-3 focus:border-blue-500 focus:outline-none">
                    <option>+91</option>
                  </select>
                  <div className="relative flex-1">
                    <input
                      type="tel"
                      name="whatsappNumber"
                      value={formData.whatsappNumber}
                      onChange={handleInputChange}
                      placeholder="10-digit number"
                      required
                      pattern="[0-9]{10}"
                      className="w-full rounded-lg border border-slate-300 py-3 px-4 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-base font-semibold text-slate-900">
                  3. Email address <span className="text-red-600">*</span>
                </label>
                <p className="mb-3 text-sm text-slate-600">
                  We'll use this for login and important updates
                </p>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Mail className="h-5 w-5" />
                  </span>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="e.g. priya@example.com"
                    required
                    className="w-full rounded-lg border border-slate-300 py-3 pl-12 pr-4 text-base focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              {/* Teaching Experience */}
              <div>
                <label className="mb-3 block text-base font-semibold text-slate-900">
                  4. Teaching experience <span className="text-red-600">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {experienceOptions.map((exp) => (
                    <button
                      key={exp}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, teachingExperience: exp }))}
                      className={`rounded-lg border-2 px-3 py-2 text-sm font-medium transition ${
                        formData.teachingExperience === exp
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {exp}
                    </button>
                  ))}
                </div>
              </div>

              {/* Current Occupation */}
              <div>
                <label className="mb-3 block text-base font-semibold text-slate-900">
                  5. Current occupation <span className="text-red-600">*</span>
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {occupationOptions.map((occ) => (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, currentOccupation: occ, currentlyWorking: occ !== "Student" }))}
                      className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition ${
                        formData.currentOccupation === occ
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <span className="text-2xl">
                        {occ === "School Teacher" && "🏫"}
                        {occ === "College Lecturer" && "🎓"}
                        {occ === "Student" && "📚"}
                        {occ === "Freelancer" && "💼"}
                        {occ === "Working Professional" && "🏢"}
                        {occ === "Other" && "⋯"}
                      </span>
                      <span className="text-center text-sm font-medium">{occ}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Teaching Mode */}
              <div>
                <label className="mb-3 block text-base font-semibold text-slate-900">
                  6. Teaching mode <span className="text-red-600">*</span>
                </label>
                <p className="mb-3 text-sm text-slate-600">How would you like to teach?</p>
                <div className="grid grid-cols-3 gap-3">
                  {modeOptions.map((mode) => (
                    <button
                      key={mode.value}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, teachingMode: mode.value }))}
                      className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition ${
                        formData.teachingMode === mode.value
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <span className="text-2xl">{mode.icon}</span>
                      <span className="text-center text-sm font-medium">{mode.label}</span>
                      <span className="text-center text-xs text-slate-500">{mode.hint}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="mb-3 block text-base font-semibold text-slate-900">
                  7. Your location <span className="text-red-600">*</span>
                </label>
                <button
                  type="button"
                  className="mb-4 flex w-full items-center justify-between rounded-lg border-2 border-blue-600 bg-blue-50 px-4 py-3 text-left transition hover:bg-blue-100"
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-blue-600" />
                    <div>
                      <div className="font-semibold text-blue-900">Add your location on the map</div>
                      <div className="text-sm text-blue-700">
                        {formData.preferredAreas.length > 0
                          ? formData.preferredAreas.join(", ")
                          : "Search, drop a pin, or use your current location"}
                      </div>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-blue-600">Add</span>
                </button>
                
                <p className="mb-3 text-sm font-medium text-slate-700">Or select your area:</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {areaOptions.map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => handleMultiSelect("preferredAreas", area)}
                      className={`rounded-lg border-2 px-3 py-2 text-sm transition ${
                        formData.preferredAreas.includes(area)
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {area}
                    </button>
                  ))}
                </div>
              </div>

              {/* Consent Checkbox */}
              <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <input
                  type="checkbox"
                  required
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <label className="text-sm text-slate-700">
                  I agree to Bangalore Tuition Hub using my details for tuition opportunities
                  and contacting me via WhatsApp, email, or SMS. <span className="text-red-600">*</span>
                </label>
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <div className="border-t border-slate-200 pt-6">
                <button
                  type="submit"
                  disabled={loading || formData.preferredAreas.length === 0}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-4 text-base font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? "Submitting..." : "Submit my details"}
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
                <div className="mt-3 flex items-center justify-center gap-1 text-xs text-slate-500">
                  <Shield className="h-3 w-3" />
                  <span>Your details are only shared with our team</span>
                </div>
              </div>
            </form>

            {/* WhatsApp CTA */}
            <div className="mt-8 rounded-xl bg-green-50 p-6">
              <div className="flex items-start gap-4">
                <div className="rounded-full bg-green-100 p-3">
                  <svg className="h-8 w-8 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="mb-1 font-semibold text-green-900">
                    Send me tuition leads on WhatsApp
                  </h3>
                  <p className="mb-3 text-sm text-green-800">
                    Join our tutor community. We don't share your number with anyone else.
                  </p>
                  <a
                    href="https://wa.me/917525864470?text=Hi, I'm interested in teaching opportunities"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-green-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
                  >
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    Join on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

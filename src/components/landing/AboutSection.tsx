import { Mail, MapPin, Phone, Globe } from "lucide-react";
import type { LandingProfile } from "@/lib/landing";

export function AboutSection({ profile }: { profile: LandingProfile }) {
  const contacts = [
    { icon: MapPin, label: profile.address },
    { icon: Phone, label: profile.phone },
    { icon: Mail, label: profile.email },
    { icon: Globe, label: profile.website },
  ].filter((item) => item.label);

  return (
    <section id="about" className="bg-white px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C4A052]">Tentang Kami</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#0B1736] sm:text-4xl">{profile.businessName}</h2>
          {profile.tagline ? <p className="mt-4 text-lg font-medium text-[#1D4ED8]">{profile.tagline}</p> : null}
        </div>
        <div>
          <p className="text-base leading-8 text-slate-600">
            Imperial Laundry hadir untuk pelanggan yang membutuhkan layanan laundry yang bersih, rapi, dan dapat diandalkan. Kami menempatkan standar proses, transparansi layanan, dan komunikasi yang jelas sebagai bagian penting dari pengalaman pelanggan.
          </p>
          <div className="mt-8 grid gap-3">
            {contacts.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-start gap-3 rounded-lg border border-slate-200 bg-[#F8F6F0] p-4 text-sm text-slate-700">
                  <Icon size={18} className="mt-0.5 text-[#1D4ED8]" aria-hidden />
                  <span className="break-words">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

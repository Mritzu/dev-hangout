import { useState } from "react";
import {
    Link,
    useNavigate,
    useSearchParams
} from "react-router-dom";

import { signup } from "../../api";
import toast from "react-hot-toast";
import { ArrowRight, Lock, Mail, User } from "lucide-react";

export default function Signup() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirectPath = searchParams.get("redirect");

    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { data } = await signup(form);
            toast.success(data.message || "Account created! Welcome to Dev Hangout!");

            if (redirectPath) {
                navigate(
                    `/login?redirect=${encodeURIComponent(redirectPath)}`
                );
            } else {
                navigate("/login");
            }
        } catch (err) {
            toast.error(
                err.response?.data?.message || "Signup failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#EFEFEF] text-[#131313] flex flex-col justify-between p-4 sm:p-6 lg:p-8">
            {/* Top brand bar */}
            <header className="mx-auto w-full max-w-md flex items-center justify-between pb-4">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center border-2 border-[#131313] bg-[#0A3BFF] text-white font-['Barlow_Condensed'] font-black text-base shadow-[2px_2px_0px_#131313]">
                        DH
                    </div>
                    <span className="font-['Barlow_Condensed'] uppercase font-black text-xl tracking-tight text-[#131313]">
                        DEV HANGOUT
                    </span>
                </div>
                <span className="font-['Barlow_Condensed'] uppercase font-bold text-xs tracking-wider text-[#525252]">
                    EST. 2026 // CODE & COLLAB
                </span>
            </header>

            {/* Signup Card */}
            <main className="mx-auto w-full max-w-md my-auto">
                <div className="rounded-none border-2 border-[#131313] bg-white p-7 sm:p-9 shadow-[8px_8px_0px_#131313]">
                    {/* Brand Header */}
                    <div className="mb-6">
                        <div className="inline-flex items-center gap-2 rounded-none border border-[#131313] bg-[#FF70C6] px-2.5 py-1 mb-3 text-[#131313]">
                            <span className="h-2 w-2 bg-[#131313]" />
                            <span className="font-['Barlow_Condensed'] uppercase tracking-widest text-[11px] font-bold text-[#131313]">
                                JOIN THE COMMUNITY
                            </span>
                        </div>

                        <h1 className="font-['Barlow_Condensed'] uppercase font-black tracking-tight text-[#131313] text-4xl sm:text-5xl leading-none">
                            CREATE <span className="font-['Instrument_Serif'] font-normal italic lowercase text-4xl sm:text-5xl text-[#0A3BFF]">account</span>
                        </h1>

                        <p className="mt-2 font-['Instrument_Serif'] italic text-base text-[#525252]">
                            Create your developer profile to start collaborating in real time.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252] mb-1.5">
                                FULL NAME
                            </label>
                            <div className="relative">
                                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#525252]" />
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="Alex Rivers"
                                    className="w-full rounded-none border-2 border-[#131313] bg-[#EFEFEF] pl-10 pr-4 py-2.5 text-sm text-[#131313] placeholder:text-[#525252]/50 outline-none transition focus:bg-white focus:border-[#0A3BFF]"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252] mb-1.5">
                                EMAIL ADDRESS
                            </label>
                            <div className="relative">
                                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#525252]" />
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="name@domain.com"
                                    className="w-full rounded-none border-2 border-[#131313] bg-[#EFEFEF] pl-10 pr-4 py-2.5 text-sm text-[#131313] placeholder:text-[#525252]/50 outline-none transition focus:bg-white focus:border-[#0A3BFF]"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252] mb-1.5">
                                PASSWORD
                            </label>
                            <div className="relative">
                                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#525252]" />
                                <input
                                    type="password"
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    required
                                    placeholder="Create a strong password"
                                    className="w-full rounded-none border-2 border-[#131313] bg-[#EFEFEF] pl-10 pr-4 py-2.5 text-sm text-[#131313] placeholder:text-[#525252]/50 outline-none transition focus:bg-white focus:border-[#0A3BFF]"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="ef-split-btn ef-split-btn-primary w-full justify-between mt-3 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <span className="ef-label flex-1 text-center font-['Barlow_Condensed'] font-black tracking-wider text-sm py-3 px-4">
                                {loading ? "CREATING PROFILE..." : "CREATE FREE ACCOUNT"}
                            </span>
                            <span className="ef-icon py-3 px-4">
                                <ArrowRight size={18} strokeWidth={2.5} />
                            </span>
                        </button>
                    </form>

                    <p className="mt-6 text-center font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252] border-t-2 border-[#131313]/10 pt-4">
                        ALREADY PART OF THE HANGOUT?{" "}
                        <Link
                            to={
                                redirectPath
                                    ? `/login?redirect=${encodeURIComponent(redirectPath)}`
                                    : "/login"
                            }
                            className="text-[#0A3BFF] font-black underline hover:text-[#131313] ml-1"
                        >
                            SIGN IN →
                        </Link>
                    </p>
                </div>
            </main>

            <footer className="mx-auto w-full max-w-md text-center py-4 font-['Barlow_Condensed'] uppercase tracking-widest text-[11px] font-bold text-[#525252]">
                DEV HANGOUT · BUILT FOR DEVELOPERS
            </footer>
        </div>
    );
}

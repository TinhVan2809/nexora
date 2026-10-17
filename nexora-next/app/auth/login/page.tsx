'use client';
import Image from "next/image";
import Link from "next/link";
import {
    RiArrowLeftLine, RiCheckLine,
    RiLockLine, RiEyeLine, RiEyeCloseLine
} from "@remixicon/react";
import { useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from "react";
import { authService } from "@/services/api";
import { useRouter } from "next/navigation";

export default function Login() {

    const router = useRouter();

    const [isShowPassword, setIsShowPassword] = useState(false);

    const passwordRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") {
            event.preventDefault();
            passwordRef.current?.focus();
        }
    }

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const {name, value} = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try{
            const result = await authService.login(formData);
            if(result.success) {
                router.replace(result.data.user.role === "admin" ? "/dashboard" : "/");
            }
        } catch(_err) {
            console.error(_err);
        }
    }


    return (
        <div className="flex h-dvh w-full">
            <div className="hidden xl:block">
                <div className="bg-[#101820] flex flex-col">
                <header className="flex justify-between px-15">
                    <div className="flex items-center">
                        <div className="relative w-16 h-16">
                            <Image src={"/logo.png"} fill sizes="64px" alt="logo" loading="eager"/>
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold text-white">NEXORA</span>
                            <span className="text-[10px] text-white">CONSUMER TECHNOLOGY</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-8">
                        <span className="text-white text-xs">Khách hàng mới? <Link href="/" className="underline underline-offset-3 ml-2">Đăng ký</Link></span>
                        <span className="text-white flex items-center text-xs"><RiArrowLeftLine size={18} />Trở về cửa hàng.</span>
                    </div>
                </header>
                <div className="pt-10 px-20">
                    <aside className="flex flex-col">
                        <div className="flex items-end">
                            <p className="flex flex-col gap-4 max-w-100">
                                <span className="text-[12px] font-semibold color-primary-y">CURATED TECHNOLOGY / EST. 2026</span>
                                <span className="text-white text-4xl flex flex-col">Technology, <span className="color-primary-y">chosen better.</span></span>
                                <span className="text-sm text-white/50">Expertly selected devices, honest guidance, and premium support—before and after you buy.</span>
                            </p>
                            <div className="relative w-100 h-100">
                                <Image src={"/photo-1511140973288-19bf21d7e771.jpg"} fill sizes="(min-width: 1280px) 400px, 100vw" alt="" loading="eager" />
                            </div>
                        </div>
                        <div className="flex justify-between mt-20 py-10 border border-t-yellow-300">
                            <span className="flex items-center text-xs text-white gap-1.5"><RiCheckLine size={16} color="yellow" /> Manufacturer warranty</span>
                            <span className="flex items-center text-xs text-white gap-1.5"><RiLockLine size={16} color="yellow" /> Secure checkout</span>
                            <span className="flex items-center text-xs text-white gap-1.5"><RiCheckLine size={16} color="yellow" /> Reliable delivery</span>
                        </div>
                    </aside>
                </div>
            </div>
            </div>
            <section className="py-14 lg:py-24 px-10 lg:px-20 flex-1">
                <form className="flex flex-col gap-5" onSubmit={handleLogin}>
                    <p className="flex flex-col gap-2">
                        <span className="text-xs font-semibold text-black/50">YOUR ACCOUNT</span>
                        <span className="text-4xl font-semibold">Welcome Back.</span>
                        <span className="text-sm text-black/50">Đăng nhập để tiếp tục trải nghiệm mua sắm của bạn.</span>
                    </p>
                    <div className="flex flex-col gap-4">
                        <label className="flex flex-col">
                            Email address
                            <input type="text" placeholder="youraccount@gmail.com"  className="py-2.5 px-2 border-black/20 rounded-md outline-0 duration-200 transition-all border hover:border-black" onKeyDown={onKeyDown} name="email" onChange={handleChange}/>
                        </label>
                        <label className="flex flex-col">
                            Password
                            <div className="py-2.5 px-2 border border-black/20 rounded-md outline-0 duration-200 transition-all hover:border-black flex justify-between items-center">
                                <input type={isShowPassword ? "text" : 'password'} placeholder="Enter your password" className="w-full outline-0" ref={passwordRef} name="password" onChange={handleChange}/>
                                <button
                                    type="button"
                                    aria-label={isShowPassword ? "Hide password" : "Show password"}
                                    aria-pressed={isShowPassword}
                                    className="cursor-pointer"
                                    onClick={() => setIsShowPassword((visible) => !visible)}
                                >
                                    {isShowPassword ? <RiEyeLine size={17} /> : <RiEyeCloseLine size={17}/>}
                                </button>
                            </div>
                        </label>
                        <div className="flex justify-between">
                            <div className="flex items-center gap-1">
                                <input type="checkbox" className="cursor-pointer"/>
                                <span className="text-sm">Remenber me</span>
                            </div>
                            <Link href={"/forgot"} className="text-xs font-semibold underline underline-offset-4">Forgot password?</Link>
                        </div>
                        <button className="bg-primary-y py-3 text-sm font-semibold rounded-md mt-3 cursor-pointer" type="submit">Đăng nhập</button>
                        <div className="flex w-full items-center gap-3 mt-3">
                            <hr className="flex-1 border-black/20" />
                            <span className="shrink-0 text-xs">OR SIGN IN WITH</span>
                            <hr className="flex-1 border-black/20" />
                        </div>
                        <button className="border border-black/20 py-3 text-sm font-semibold rounded-md mt-3 flex items-center justify-center gap-1 cursor-pointer"><div className="relative w-5 h-5"><Image src={"/Google__G__logo.svg.webp"} fill sizes="20px" alt="google logo" loading="eager"/></div> Đăng nhập với Google</button>
                        <p className="flex justify-center text-xs gap-1">
                            Chưa có tài khoản? <Link href={"/auth/register"} className="font-semibold">Đăng ký</Link>
                        </p>
                        <div className="mt-3 py-3 border-t border-black/20 text-center">
                            <span className="text-xs text-black/50">Your details are encrypted and never shared without permission.</span>
                        </div>
                    </div>
                </form>
            </section>
        </div>
    )
}
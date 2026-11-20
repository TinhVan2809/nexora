'use client';

import Link from "next/link";
import { RiArrowLeftLongLine, RiEyeLine, RiEyeCloseLine } from "@remixicon/react";
import { ChangeEvent, FormEvent, useState } from "react";
import Image from "next/image";
import { authService } from "@/services/api";
import { useRouter } from "next/navigation";
export default function Register() {

    const [isShowPassword, setIsShowPassword] = useState(false);
    const [isShowConfirmPassword, setIsShowConfirmPassword] = useState(false);
    const router = useRouter();

    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    });

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handeRegister = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            const result = await authService.register(formData);
            if (result.success) {
                router.push("/auth/login");
            }
        } catch (_err) {
            console.error(_err);
        }
    }


    return (
        <div className="flex w-full">
            <aside className="max-w-107.5 bg-[#101820] hidden lg:block">
                <div className="md:p-15 p-5">
                    <span className="text-xs font-semibold color-primary-y ">NEXORA MEMBERSHIP</span>
                    <p className="text-4xl text-white">Better technology. <span className="color-primary-y">Closer to you.</span></p>
                    <span className="text-white/50 text-xs">Save your devices, track every order, and get support from people who know the products.</span>
                </div>
            </aside>
            <section className="flex flex-col flex-1">
                <header className="flex justify-end items-center px-15 py-5 gap-8 shadow-sm">
                    <span className="sm:text-sm text-xs text-gray-500">Đã có tài khoản? <Link href={"/auth/login"} className="font-bold underline underline-offset-4">Đăng nhập</Link></span>
                    <Link href={"/"} className="flex sm:text-sm text-xs items-center gap-1 cursor-pointer font-semibold"><RiArrowLeftLongLine size={18} /> Trở về cửa hàng</Link>
                </header>
                <form className="md:py-13.75 md:px-50 py-3 px-10" onSubmit={handeRegister}>
                    <div className="flex flex-col gap-3 mb-5">
                        <span className="text-xs text-black/50">JOIN NEXORA</span>
                        <h2 className="text-5xl">Tạo tài khoản.</h2>
                        <span className="sm:ext-sm text-xs text-black/50">Cách tốt hơn để mua sắm các sản phẩm công nghệ bạn yêu thích.</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1 text-xs font-semibold">
                            Full name
                            <input className="bg-white font-normal py-4 text-sm outline-0 px-2 rounded-sm border border-transparent hover:border-black/50 transition-all duration-300" type="text" name="full_name" placeholder="Lữ Văn Tính" onChange={handleChange} />
                        </label>
                        <label className="flex flex-col gap-1 text-xs font-semibold">
                            Email
                            <input className="bg-white font-normal py-4 text-sm outline-0 px-2 rounded-sm border border-transparent hover:border-black/50 transition-all duration-300" type="text" name="email" placeholder="email@example.com" onChange={handleChange} />
                        </label>
                        <label className="col-span-2 flex flex-col gap-1 text-xs font-semibold">
                            Phone number
                            <input className="bg-white font-normal py-4 text-sm outline-0 px-2 rounded-sm border border-transparent hover:border-black/50 transition-all duration-300" type="number" name="phone" placeholder="Phone number" onChange={handleChange} />
                        </label>
                        <label className="flex flex-col gap-1 text-xs font-semibold">
                            Password
                            <div className="bg-white font-normalrounded-sm border border-transparent hover:border-black/50 transition-all duration-300 flex items-center px-2">
                                <input className="bg-white font-normal py-4 text-sm rounded-sm outline-0 w-full" type={isShowPassword ? "text" : "password"} name="password" placeholder="Enter your password" onChange={handleChange} />
                                <button className="cursor-pointer" type="button" onClick={() => setIsShowPassword((v) => !v)}>
                                    {isShowPassword ? <RiEyeLine size={17} /> : <RiEyeCloseLine size={17} />}
                                </button>
                            </div>
                        </label>
                        <label className="flex flex-col gap-1 text-xs font-semibold">
                            Confirm password
                            <div className="bg-white font-normal rounded-sm border border-transparent hover:border-black/50 transition-all duration-300 flex items-center px-2">
                                <input className="bg-white font-normal py-4 text-sm rounded-sm outline-0 w-full" type={isShowConfirmPassword ? "text" : "password"} name="confirmPassword" placeholder="Enter your password" onChange={handleChange} />
                                <button className="cursor-pointer" type="button" onClick={() => setIsShowConfirmPassword((v) => !v)}>
                                    {isShowConfirmPassword ? <RiEyeLine size={17} /> : <RiEyeCloseLine size={17} />}
                                </button>
                            </div>
                        </label>
                    </div>
                    <div className="flex items-center gap-1 my-5 text-sm text-black/50">
                        <input className="py-1" type="checkbox" />
                        <span>I agree to the Terms of Service and Privacy Policy.</span>
                    </div>
                    <button className="py-3 rounded-sm text-sm text-center w-full bg-primary-y mt-5" type="submit">Đăng ký</button>
                    <div className="flex w-full items-center gap-3 mt-5">
                        <hr className="flex-1 border-black/20" />
                        <p className="shrink-0 text-[8px] font-bold opacity-50">OR SIGN IN WITH</p>
                        <hr className="flex-1 border-black/20" />
                    </div>
                    <button className="flex py-3 my-5 rounded-sm text-sm text-center w-full bg-white items-center justify-center gap-1"><div className="relative w-6 h-6"><Image src={"/Google__G__logo.svg.webp"} alt="google logo" fill sizes="24px" loading="eager"/></div> Sign up with google</button>
                    <span className="flex justify-center text-sm opacity-50 gap-1">Đã có tài khoản <Link href={"/auth/login"} className="font-bold underline underline-offset-4">Đăng nhập</Link></span>
                </form>
            </section>
        </div>
    )
}
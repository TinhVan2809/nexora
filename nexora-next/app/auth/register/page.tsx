'use client';

import Link from "next/link";
import { RiArrowLeftLongLine, RiEyeLine, RiEyeCloseLine } from "@remixicon/react";
import { ChangeEvent, FormEvent, useState } from "react";
import Image from "next/image";
import { ApiRequestError, authService } from "@/services/api";
import { useRouter } from "next/navigation";

type RegisterField = "full_name" | "email" | "phone" | "password" | "confirmPassword";

function isRegisterField(field: string | undefined): field is RegisterField {
    return field === "full_name" ||
        field === "email" ||
        field === "phone" ||
        field === "password" ||
        field === "confirmPassword";
}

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
    const [fieldErrors, setFieldErrors] = useState<Partial<Record<RegisterField, string>>>({});
    const [formError, setFormError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        setFieldErrors((prev) => ({
            ...prev,
            [name]: undefined,
            ...(name === "password" ? { confirmPassword: undefined } : {}),
        }));
        setFormError("");
    }

    const handeRegister = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFieldErrors({});
        setFormError("");
        setIsSubmitting(true);

        try {
            const result = await authService.register(formData);
            if (result.success) {
                router.push("/auth/login");
            }
        } catch (error) {
            if (error instanceof ApiRequestError && error.errors.length > 0) {
                const nextErrors: Partial<Record<RegisterField, string>> = {};
                for (const validationError of error.errors) {
                    if (
                        isRegisterField(validationError.field) &&
                        !nextErrors[validationError.field]
                    ) {
                        nextErrors[validationError.field] = validationError.message;
                    }
                }
                setFieldErrors(nextErrors);
                if (Object.keys(nextErrors).length === 0) {
                    setFormError(error.message);
                }
            } else {
                setFormError(error instanceof Error ? error.message : "Đăng ký thất bại. Vui lòng thử lại.");
            }
        } finally {
            setIsSubmitting(false);
        }
    }

    const inputClass = (field: RegisterField) =>
        `bg-white font-normal py-4 text-sm outline-0 px-2 rounded-sm border transition-all duration-300 ${
            fieldErrors[field] ? "border-red-500" : "border-[#a6a6a692] hover:border-black/50"
        }`;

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
                    {formError && (
                        <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                            {formError}
                        </p>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1 text-xs font-semibold">
                            Full name
                            <input className={inputClass("full_name")} type="text" name="full_name" placeholder="Lữ Văn Tính" value={formData.full_name} aria-invalid={Boolean(fieldErrors.full_name)} aria-describedby={fieldErrors.full_name ? "register-full-name-error" : undefined} onChange={handleChange} />
                            {fieldErrors.full_name && <span id="register-full-name-error" className="text-xs font-normal text-red-600" role="alert">{fieldErrors.full_name}</span>}
                        </label>
                        <label className="flex flex-col gap-1 text-xs font-semibold">
                            Email
                            <input className={inputClass("email")} type="text" name="email" placeholder="email@example.com" value={formData.email} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "register-email-error" : undefined} onChange={handleChange} />
                            {fieldErrors.email && <span id="register-email-error" className="text-xs font-normal text-red-600" role="alert">{fieldErrors.email}</span>}
                        </label>
                        <label className="col-span-2 flex flex-col gap-1 text-xs font-semibold">
                            Phone number
                            <input className={inputClass("phone")} type="tel" name="phone" placeholder="Phone number" value={formData.phone} aria-invalid={Boolean(fieldErrors.phone)} aria-describedby={fieldErrors.phone ? "register-phone-error" : undefined} onChange={handleChange} />
                            {fieldErrors.phone && <span id="register-phone-error" className="text-xs font-normal text-red-600" role="alert">{fieldErrors.phone}</span>}
                        </label>
                        <label className="flex flex-col gap-1 text-xs font-semibold">
                            Password
                            <div className={`bg-white flex items-center rounded-sm border px-2 transition-all duration-300 ${fieldErrors.password ? "border-red-500" : "border-[#a6a6a692] hover:border-black/50"}`}>
                                <input className="bg-white py-4 text-sm outline-0 w-full" type={isShowPassword ? "text" : "password"} name="password" placeholder="Enter your password" value={formData.password} aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? "register-password-error" : undefined} onChange={handleChange} />
                                <button className="cursor-pointer" type="button" onClick={() => setIsShowPassword((v) => !v)}>
                                    {isShowPassword ? <RiEyeLine size={17} /> : <RiEyeCloseLine size={17} />}
                                </button>
                            </div>
                            {fieldErrors.password && <span id="register-password-error" className="text-xs font-normal text-red-600" role="alert">{fieldErrors.password}</span>}
                        </label>
                        <label className="flex flex-col gap-1 text-xs font-semibold">
                            Confirm password
                            <div className={`bg-white flex items-center rounded-sm border px-2 transition-all duration-300 ${fieldErrors.confirmPassword ? "border-red-500" : "border-[#a6a6a692] hover:border-black/50"}`}>
                                <input className="bg-white py-4 text-sm outline-0 w-full" type={isShowConfirmPassword ? "text" : "password"} name="confirmPassword" placeholder="Enter your password" value={formData.confirmPassword} aria-invalid={Boolean(fieldErrors.confirmPassword)} aria-describedby={fieldErrors.confirmPassword ? "register-confirm-password-error" : undefined} onChange={handleChange} />
                                <button className="cursor-pointer" type="button" onClick={() => setIsShowConfirmPassword((v) => !v)}>
                                    {isShowConfirmPassword ? <RiEyeLine size={17} /> : <RiEyeCloseLine size={17} />}
                                </button>
                            </div>
                            {fieldErrors.confirmPassword && <span id="register-confirm-password-error" className="text-xs font-normal text-red-600" role="alert">{fieldErrors.confirmPassword}</span>}
                        </label>
                    </div>
                    <div className="flex items-center gap-1 my-5 text-sm text-black/50">
                        <input className="py-1" type="checkbox" />
                        <span>I agree to the Terms of Service and Privacy Policy.</span>
                    </div>
                    <button disabled={isSubmitting} className="py-3 rounded-sm text-sm text-center w-full bg-primary-y mt-5 disabled:cursor-not-allowed disabled:opacity-60" type="submit">{isSubmitting ? "Đang đăng ký..." : "Đăng ký"}</button>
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
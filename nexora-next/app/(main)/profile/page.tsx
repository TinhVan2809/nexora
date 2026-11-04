"use client";   

import { useAuth } from "@/contexts/AuthContext"
export default function Profile () {
    const {user} = useAuth();
    console.log(user);  
    return (
        <div className="">
            <span>{user?.email}</span>
        </div>
    )
}
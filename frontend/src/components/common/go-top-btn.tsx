"use client"

import { ChevronsUp } from "lucide-react";
import { Button } from "../ui/button";
import { useEffect, useState } from "react";

export default function GoTopButton() {
    const [show, setShow] = useState(false)

    const handleGoTop = () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    }

    useEffect(() => {
        const handleScroll = () => {
            setShow(window.scrollY > 300);
        }
        // Reload giữa trang: trình duyệt giữ vị trí cuộn cũ nên phải kiểm tra ngay
        handleScroll();
        window.addEventListener("scroll", handleScroll)

        return () => {
            window.removeEventListener("scroll", handleScroll);
        }
    }, [])

    return (
        <Button className={`${show ? "flex" : "hidden"} px-4 py-2 min-h-10 fixed bottom-8 md:bottom-16 right-8 z-20 font-semibold`} onClick={handleGoTop} aria-label="Cuộn lên đầu trang">
            Lên đầu <ChevronsUp size={24} />
        </Button>
    )
}
